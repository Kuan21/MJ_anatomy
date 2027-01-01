import type {SceneState} from '../anatomy';

/** What the page showed before the flow: everything the flow changes in the state of the scene. */
export type Before=Pick<SceneState,'visible'|'focusParts'|'fadedParts'|'flowVessels'|'flowOrgans'|'nerveFilter'>;
export const beforeOf=(s:SceneState):Before=>({visible:s.visible,focusParts:s.focusParts,fadedParts:s.fadedParts,nerveFilter:s.nerveFilter,flowVessels:undefined,flowOrgans:undefined});

/** The parts on screen are still those of the flow (`ours`), or those of the last state seen: a change of choice reaches the state one step later. */
export const sameView=(s:SceneState,ours:string[]|undefined,last:SceneState)=>s.focusParts===ours||s.focusParts===last.focusParts;

/**
 * The state after the flow. `last` is the last state in which the flow was in place: a field that is still the same belongs to the flow and goes back to what it was before;
 * a field that has changed was set by the view the reader went to (a region, a teaching mode …) and stays. Used on every way out, so that no way can leave switches off or parts see-through.
 */
export function leaveFlow(s:SceneState,last:SceneState,before:Before):SceneState{
 const back=<K extends keyof Before>(k:K):Before[K]=>s[k]===last[k]?before[k]:s[k];
 return {...s,visible:back('visible'),focusParts:back('focusParts'),fadedParts:back('fadedParts'),nerveFilter:back('nerveFilter'),flowVessels:undefined,flowOrgans:undefined};
}
