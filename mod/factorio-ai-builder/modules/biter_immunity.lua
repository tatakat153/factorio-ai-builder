--[[
  Factorio AI Builder - Biter Immunity Module
  Prevents the AI character from taking damage from hostile forces.
--]]

local config = require("__factorio-ai-builder__/config")
local utils = require("__factorio-ai-builder__/modules/utils")

local biter_immunity = {}

-- Called from control.lua on on_entity_damaged event
function biter_immunity.on_entity_damaged(event)
  if not config.BITER_IMMUNITY then return end
  if not storage.agent or not storage.agent.entity then return end

  local entity = event.entity
  if not entity or not entity.valid then return end

  -- Only protect our AI agent character
  if entity ~= storage.agent.entity then return end

  -- Check if damage came from an enemy force
  local cause = event.cause
  if cause and cause.valid and cause.force and cause.force.name == "enemy" then
    entity.health = entity.prototype.max_health or entity.health
    utils.debug("Enemy damage on agent nullified")
  end
end

return biter_immunity
