-- luacheck configuration for the Factorio mod
std = "lua52"
max_line_length = 120

-- Factorio event handlers routinely ignore the event table.
unused_args = false

-- Globals provided by the Factorio runtime (control + data stage).
read_globals = {
  "game",
  "script",
  "defines",
  "remote",
  "prototypes",
  "settings",
  "helpers",
  "commands",
  "log",
  "storage",
  "util",
  "data",
  "mods",
  "serpent",
  "rendering",
}

files["mod/factorio-ai-builder/data.lua"] = {
  read_globals = { "data" },
}
