import asyncio
import math

import pytest

from rcon_client import RCONClient


@pytest.fixture
def client():
    return RCONClient("127.0.0.1", 34198, "pw")


class TestSerialize:
    def test_primitives(self, client):
        assert client._serialize_value(None) == "nil"
        assert client._serialize_value(True) == "true"
        assert client._serialize_value(False) == "false"
        assert client._serialize_value(3) == "3"
        assert client._serialize_value(1.5) == "1.5"

    def test_special_numbers(self, client):
        assert client._serialize_value(math.inf) == "math.huge"
        assert client._serialize_value(-math.inf) == "-math.huge"
        assert client._serialize_value(float("nan")) == "0/0"

    def test_string_escaping(self, client):
        assert client._serialize_value('a"b') == '"a\\"b"'
        assert client._serialize_value("a\\b") == '"a\\\\b"'
        assert client._serialize_value("a\nb") == '"a\\nb"'
        # A raw CR would terminate the Lua short string and break the command.
        assert client._serialize_value("a\rb") == '"a\\rb"'
        assert client._serialize_value("a\0b") == '"a\\0b"'

    def test_containers(self, client):
        assert client._serialize_value([1, "x"]) == '{1, "x"}'
        assert client._serialize_value({"x": 1, 2: "y"}) == '{["x"] = 1, [2] = "y"}'

    def test_args_prefix(self, client):
        assert client._serialize_args(()) == ""
        assert client._serialize_args((1, 2)) == ", 1, 2"


class TestParseResponse:
    def test_plain_json(self, client):
        assert client._parse_json_response('{"success": true, "data": 1}') == {
            "success": True, "data": 1
        }

    def test_ignores_leading_noise(self, client):
        raw = 'junk before {"success": false, "error": "no_agent"}'
        assert client._parse_json_response(raw)["error"] == "no_agent"

    def test_braces_inside_strings(self, client):
        raw = '{"success": true, "data": {"text": "a}b{c"}}'
        assert client._parse_json_response(raw)["data"]["text"] == "a}b{c"

    def test_empty_and_missing(self, client):
        assert client._parse_json_response("")["error"] == "empty_response"
        assert client._parse_json_response("no json here")["error"] == "no_json_found"

    def test_malformed(self, client):
        assert client._parse_json_response('{"success": true')["error"] == "malformed_json"


class TestRemoteCall:
    def test_command_shape(self, client, monkeypatch):
        captured = {}

        async def fake_send(command):
            captured["command"] = command
            return '{"success": true, "data": {"ok": 1}}'

        monkeypatch.setattr(client, "ensure_connected", lambda: _true())
        monkeypatch.setattr(client, "_send_command", fake_send)

        result = asyncio.run(client.remote_call("ai_builder", "walk_to", {"x": 1, "y": 2}, False))

        assert result == {"success": True, "data": {"ok": 1}}
        assert 'remote.call("ai_builder", "walk_to", {["x"] = 1, ["y"] = 2}, false)' in captured["command"]

    def test_not_connected(self, client, monkeypatch):
        async def fake_connect():
            return False

        monkeypatch.setattr(client, "connect", fake_connect)
        result = asyncio.run(client.remote_call("ai_builder", "get_agent_state"))
        assert result["error"] == "rcon_not_connected"

    def test_failure_drops_socket_without_retry(self, client, monkeypatch):
        calls = []

        async def fake_send(command):
            calls.append(command)
            raise ConnectionError("broken pipe")

        monkeypatch.setattr(client, "ensure_connected", lambda: _true())
        monkeypatch.setattr(client, "_send_command", fake_send)
        client.client = object()

        result = asyncio.run(client.remote_call("ai_builder", "place_entity", "belt"))

        assert result["error"] == "rcon_error"
        assert len(calls) == 1, "a failed command must not be replayed"
        assert client.client is None, "socket must be dropped so the next call reconnects"


async def _true():
    return True
