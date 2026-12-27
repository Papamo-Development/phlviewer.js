const TEXT_MESSAGES: Record<string, string> = {
  '#Affirmative': 'Affirmative.',
  '#All_Hostages_Rescued': 'All Hostages have been rescued!',
  '#Bomb_Defused': 'The bomb has been defused!',
  '#Bomb_Planted': 'The bomb has been planted!',
  '#CTs_PreventEscape': 'The CTs have prevented most of the terrorists from escaping!',
  '#CTs_Win': 'Counter-Terrorists Win!',
  '#Cover_me': 'Cover Me!',
  '#Enemy_down': 'Enemy down.',
  '#Enemy_spotted': 'Enemy spotted.',
  '#Escaping_Terrorists_Neutralized': 'All of the escaping terrorists have been neutralized!',
  '#Fire_in_the_hole': 'Fire in the hole!',
  '#Follow_me': 'Follow Me.',
  '#Game_Commencing': 'Game Commencing!',
  '#Game_will_restart_in': 'The game will restart in %s1 %s2',
  '#Get_in_position_and_wait': 'Get in position and wait for my go.',
  '#Get_out_of_there': "Get out of there, it's gonna blow!",
  '#Go_go_go': 'Go go go!',
  '#Hold_this_position': 'Hold This Position.',
  '#Hostages_Not_Rescued': 'Hostages have not been rescued!',
  '#In_position': "I'm in position.",
  '#Need_backup': 'Need backup.',
  '#Negative': 'Negative.',
  '#Regroup_team': 'Regroup Team.',
  '#Report_in_team': 'Report in, team.',
  '#Reporting_in': 'Reporting in.',
  '#Roger_that': 'Roger that.',
  '#Round_Draw': 'Round Draw!',
  '#Sector_clear': 'Sector clear.',
  '#Stick_together_team': 'Stick together, team.',
  '#Storm_the_front': 'Storm the Front!',
  '#Taking_fire': 'Taking Fire...Need Assistance!',
  '#Target_Bombed': 'Target Successfully Bombed!',
  '#Target_Saved': 'Target has been saved!',
  '#Team_fall_back': 'Team, fall back!',
  '#Terrorists_Escaped': 'The terrorists have escaped!',
  '#Terrorists_Not_Escaped': 'Terrorists have not escaped!',
  '#Terrorists_Win': 'Terrorists Win!',
  '#VIP_Assassinated': 'VIP has been assassinated!',
  '#VIP_Escaped': 'The VIP has escaped!',
  '#VIP_Not_Escaped': 'VIP has not escaped!',
  '#You_take_the_point': 'You Take the Point.'
}

/** False for a game token this viewer has no words for; it must not be shown as it is. */
export const hasText = (token: string) => !token.startsWith('#') || token in TEXT_MESSAGES

export const localizeText = (token: string, parameters: string[] = []) => {
  let text = TEXT_MESSAGES[token] ?? token.replace(/^#/, '')
  parameters.forEach((parameter, index) => {
    text = text.split(`%s${index + 1}`).join(parameter)
  })
  return text.replace(/[\r\n]+/g, '').trim()
}
