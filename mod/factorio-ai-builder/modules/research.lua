--[[
  Factorio AI Builder - Research Module
  Technology management.
--]]

local agent = require("__factorio-ai-builder__/modules/agent")

local research = {}

-- Returning every technology at once wastes a lot of tokens, so the caller can
-- narrow the result with a substring filter and a limit.
function research.get_technologies(only_available, name_filter, limit)
  if not agent.exists() then
    return nil, "no_agent"
  end

  local entity = agent.get_entity()
  local force = entity.force
  local max_items = limit or 50
  local filter = (name_filter and name_filter ~= "") and name_filter or nil

  local matched = {}
  for name, _ in pairs(prototypes.technology) do
    local force_tech = force.technologies[name]
    local available = force_tech and force_tech.enabled and not force_tech.researched
    if (not only_available or available) and (not filter or string.find(name, filter, 1, true)) then
      table.insert(matched, name)
    end
  end
  table.sort(matched)

  local techs = {}
  for i = 1, math.min(#matched, max_items) do
    local name = matched[i]
    local tech = prototypes.technology[name]
    local force_tech = force.technologies[name]

    local science_packs = {}
    if tech.research_unit_ingredients then
      for _, ing in ipairs(tech.research_unit_ingredients) do
        table.insert(science_packs, { name = ing.name, amount = ing.amount })
      end
    end

    local prerequisites = {}
    if force_tech and force_tech.prerequisites then
      for _, prereq in ipairs(force_tech.prerequisites) do
        table.insert(prerequisites, prereq.name)
      end
    end

    table.insert(techs, {
      name = name,
      researched = force_tech and force_tech.researched or false,
      enabled = force_tech and force_tech.enabled or false,
      level = force_tech and force_tech.level or 0,
      research_unit_count = tech.research_unit_count or 0,
      research_unit_energy = tech.research_unit_energy or 0,
      science_packs = science_packs,
      prerequisites = prerequisites,
    })
  end

  return {
    technologies = techs,
    total = #matched,
    truncated = #matched > #techs,
  }
end

function research.enqueue_research(technology_name)
  if not agent.exists() then
    return nil, "no_agent"
  end

  local entity = agent.get_entity()
  local force = entity.force

  if not force.technologies[technology_name] then
    return nil, "unknown_technology", { technology_name = technology_name }
  end

  local tech = force.technologies[technology_name]
  if tech.researched then
    return nil, "already_researched"
  end

  if not tech.enabled then
    return nil, "technology_not_enabled"
  end

  -- Check if already being researched
  if force.current_research and force.current_research.name == technology_name then
    return { researching = true, technology = technology_name, progress = force.research_progress }
  end

  -- Set research
  force.current_research = technology_name

  return {
    researching = true,
    technology = technology_name,
    progress = force.research_progress,
  }
end

function research.cancel_current_research()
  if not agent.exists() then
    return nil, "no_agent"
  end

  local entity = agent.get_entity()
  local force = entity.force

  if not force.current_research then
    return nil, "no_active_research"
  end

  local name = force.current_research.name
  force.current_research = nil

  return { cancelled = true, technology = name }
end

function research.get_current_research()
  if not agent.exists() then
    return nil, "no_agent"
  end

  local force = agent.get_entity().force

  if not force.current_research then
    return { researching = false }
  end

  return {
    researching = true,
    technology = force.current_research.name,
    progress = force.research_progress,
  }
end

return research
