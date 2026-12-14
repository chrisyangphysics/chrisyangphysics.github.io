// A fixed mass of water, in equilibrium at 1 atm, with only p dV work.
// Temperatures in °C, masses in kg and energies in kJ.
(function () {
 'use strict';
 // Rounded classroom values for specific heats (kJ/kg/K) and latent heats (kJ/kg).
 const constants=Object.freeze({
   cIce:2.1, cWater:4.2, cSteam:2.0, fusion:334, vaporisation:2260,
   pressure:101.325, gasConstant:0.4615,
   // NISTIR 5078, Table 1 at 100 °C. Specific volumes converted to m³/kg.
   liquidVolume:0.00104346, vapourVolume:1.6718
 });
 const k=constants;
 const boilingWork=k.pressure*(k.vapourVolume-k.liquidVolume); // kPa m³/kg = kJ/kg

 function create(mass=0.1,initial=-20){
   if(!Number.isFinite(mass)||mass<=0)throw new RangeError('Mass must be positive and finite in kg.');
   if(!Number.isFinite(initial)||initial< -40||initial> -1)throw new RangeError('Initial ice temperature must be from −40 to −1 °C.');
   const temps=Object.freeze([initial,0,0,100,100,120]);
   const heats=Object.freeze([
     -initial*k.cIce, k.fusion, 100*k.cWater, k.vaporisation, 20*k.cSteam
   ].map(specific=>mass*specific));
   const edges=[0];
   for(const heat of heats)edges.push(edges[edges.length-1]+heat);
   Object.freeze(edges);
   const total=edges[5];
   const tolerance=8*Number.EPSILON*total;

   // q is net heat relative to the starting ice. On cooling it moves towards zero.
   // At an exact boundary show the stage we are entering. Fractions always run
   // from the lower to the higher enthalpy end, independent of playback direction.
   function at(q,direction=1){
     if(!Number.isFinite(q))throw new RangeError('Heat must be finite in kJ.');
     q=Math.max(0,Math.min(total,q));
     for(const edge of edges){
       if(Math.abs(q-edge)<=tolerance){q=edge;break}
     }
     let index=0;
     while(index<4&&(q>edges[index+1]||(q===edges[index+1]&&direction>=0)))index++;
     const stageQ=q-edges[index];
     const fraction=stageQ/(edges[index+1]-edges[index]);
     const temp=temps[index]+fraction*(temps[index+1]-temps[index]);
     const ice=index===0?1:index===1?1-fraction:0;
     const steam=index===4?1:index===3?fraction:0;
     const water=index===1?fraction:index===2?1:index===3?1-fraction:0;

     // Sensible/latent heat are process totals, not a kinetic/potential split.
     const latent=(water+steam)*heats[1]+steam*heats[3];
     const sensible=q-latent;
     // Neglect the very small volume work in solid and liquid stages. Use an
     // ideal-gas increment for expansion of the superheated vapour above 100 °C.
     const superheatWork=mass*k.gasConstant*Math.max(0,temp-100);
     const work=mass*steam*boilingWork+superheatWork;
     const stageWork=index===4?superheatWork:work;
     return {q,temp,index,fraction,ice,water,steam,sensible,latent,
       work,deltaU:q-work,stageQ,stageWork,stageDeltaU:stageQ-stageWork};
   }
   return Object.freeze({mass,initial,total,edges,temps,heats,at});
 }
 const api=Object.freeze({create,constants});
 if(typeof window!=='undefined')window.PhaseModel=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
