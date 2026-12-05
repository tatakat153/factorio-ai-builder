--[[
  Factorio AI Builder - Utilities
  Serialization, math helpers, validation.
--]]

local config = require("__factorio-ai-builder__/config")

local utils = {}

-- ============================================================================
-- Position & Math
-- ============================================================================

function utils.distance(a, b)
  return ((a.x - b.x) ^ 2 + (a.y - b.y) ^ 2) ^ 0.5
end

function utils.manhattan_distance(a, b)
  return math.abs(a.x - b.x) + math.abs(a.y - b.y)
end

function utils.direction_toward(from, to)
  local dx = to.x - from.x
  local dy = to.y - from.y

  -- Factorio defines direction 0 = north, increments clockwise
  -- north=0, northeast=1, east=2, southeast=3, south=4, southwest=5, west=6, northwest=7
  if math.abs(dx) < 0.1 and math.abs(dy) < 0.1 then
    return nil -- same position
  end

  local angle = math.atan2(dx, -dy) -- Factorio: negative y is north
  -- Normalize to [0, 2π)
  if angle < 0 then angle = angle + 2 * math.pi end

  -- Convert to 8-direction
  local eighth = math.floor((angle + math.pi / 8) / (math.pi / 4)) % 8
  return eighth
end

function utils.position_to_table(pos)
  if not pos then return nil end
  return { x = pos.x, y = pos.y }
end

function utils.table_to_position(t)
  if not t then return nil end
  return { x = t.x or t[1], y = t.y or t[2] }
end

-- ============================================================================
-- Entity helpers
-- ============================================================================

function utils.get_entity_at(surface, position, name_filter)
  local entities
  if name_filter then
    entities = surface.find_entities_filtered {
      position = position,
      name = name_filter,
      limit = 1,
    }
  else
    entities = surface.find_entities_filtered {
      position = position,
      limit = 1,
    }
  end
  if entities and #entities > 0 then
    return entities[1]
  end
  return nil
end

function utils.table_size(t)
  local count = 0
  for _ in pairs(t) do count = count + 1 end
  return count
end

-- Ask Factorio itself whether the entity fits, so the real collision box and
-- placement rules are honoured (the old 1x1 tile probe let 3x3 machines overlap).
-- `extra` may carry direction / type for entities that need them.
function utils.can_place_entity(surface, position, entity_name, force, extra)
  if not prototypes.entity[entity_name] then
    return false, "unknown_entity", nil
  end

  local query = {
    name = entity_name,
    position = position,
    force = force,
  }
  if extra then
    for k, v in pairs(extra) do query[k] = v end
  end

  local ok, reason = surface.can_place_entity(query)
  if ok then return true end

  local existing = surface.find_entities_filtered {
    area = {
      { position.x - 0.5, position.y - 0.5 },
      { position.x + 0.5, position.y + 0.5 },
    },
    limit = 1,
  }
  return false, reason or "cannot_place", existing and existing[1] or nil
end

-- ============================================================================
-- Logging
-- ============================================================================

function utils.debug(msg)
  if config.DEBUG_MODE then
    log(config.DEBUG_LOG_PREFIX .. " " .. msg)
  end
end

function utils.info(msg)
  log(config.DEBUG_LOG_PREFIX .. " " .. msg)
end

-- ============================================================================
-- Direction helpers
-- ============================================================================

-- Factorio direction constants
utils.DIRECTIONS = {
  NORTH = 0,
  NORTHEAST = 1,
  EAST = 2,
  SOUTHEAST = 3,
  SOUTH = 4,
  SOUTHWEST = 5,
  WEST = 6,
  NORTHWEST = 7,
}

utils.DIRECTION_VECTORS = {
  [0] = { x = 0, y = -1 },   -- north
  [1] = { x = 1, y = -1 },   -- northeast
  [2] = { x = 1, y = 0 },    -- east
  [3] = { x = 1, y = 1 },    -- southeast
  [4] = { x = 0, y = 1 },    -- south
  [5] = { x = -1, y = 1 },   -- southwest
  [6] = { x = -1, y = 0 },   -- west
  [7] = { x = -1, y = -1 },  -- northwest
}

return utils
