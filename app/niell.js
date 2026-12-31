import * as T from "three";

// Original avatar from Niell's Midnight on the Mountain.
export function makeNiell(scene,group,shape){
  const body=group(scene);
  const skin=0xffbc91,hair=0x37202a,ink=0x251928,jacket=0x777888
  const oval=(...args)=>shape(body,...args)
  const legs=[],arms=[]
  oval(0x393642,0,.68,0,.265,.33,.19)
  oval(0xfaf5e6,0,.452,0,.24,.04,.166)
  for(const s of [-1,1]){
    const leg=group(body,s*.132,.48,0)
    legs.push(leg)
    shape(leg,0x41404e,0,-.205,0,.139,.276,.142)
    shape(leg,0x292837,0,-.36,0,.132,.067,.14)
    shape(leg,0xfffaf3,0,-.407,.058,.13,.093,.195)
    shape(leg,0xd8d4db,0,-.46,.058,.131,.037,.196)
    for(let j=0;j<3;j++)shape(leg,0x4b4752,0,-.331-j*.009,.054+j*.03,.071,.011,.01)
    oval(jacket,s*.185,.706,.01,.135,.31,.207).rotation.z=-s*.1
    const shoulder=group(body,s*.255,.895,0)
    const elbow=group(shoulder,0,-.29,0)
    arms.push({shoulder,elbow,s})
    shape(shoulder,jacket,0,-.127,0,.122,.218,.126)
    shape(elbow,0x696979,0,-.112,0,.114,.19,.117)
    shape(elbow,0x454453,0,-.235,0,.108,.055,.109)
    shape(elbow,skin,0,-.335,0,.094,.114,.071)
    shape(elbow,skin,-s*.081,-.311,.022,.043,.064,.044).rotation.z=-s*.48
    oval(0x44434f,s*.076,.715,.206,.013,.238,.014)
  }
  oval(jacket,0,.73,-.095,.29,.31,.125)
  oval(0x292735,0,.739,.235,.033,.36,.024).rotation.z=-.49
  oval(0x282533,-.129,.568,.231,.145,.114,.052).rotation.z=.35
  oval(0xcac2ac,.064,.854,.255,.045,.046,.016)
  oval(ink,.064,.854,.268,.028,.029,.009)
  oval(skin,0,1,0,.113,.103,.118)
  const head=group(body,0,1.35,0)
  const face=(...args)=>shape(head,...args)
  face(skin,0,0,0,.449,.408,.39)
  face(hair,0,.086,-.115,.474,.432,.393)
  for(const s of [-1,1]){
    face(skin,s*.442,-.035,0,.087,.113,.072)
    face(0xe68977,s*.466,-.034,.051,.042,.061,.023)
    face(hair,s*.41,.131,.098,.058,.176,.099)
    face(0xf48f81,s*.253,-.132,.298,.068,.028,.021)
    face(0xfff8f2,s*.171,-.021,.357,.079,.089,.03)
    face(0x573427,s*.166,-.023,.384,.057,.073,.021)
    face(ink,s*.166,-.013,.4,.043,.057,.011)
    face(0xffffff,s*.166-.017,.013,.412,.017)
    face(hair,s*.174,.114,.36,.086,.019,.021).rotation.z=-s*.13
    face(0x654349,s*.36,.019,.223,.012,.013,.193).rotation.y=-s*.35
    face(0x573941,s*.177,-.02,.409,1,1,1,new T.TorusGeometry(.147,.01,8,44)).rotation.y=s*.24
  }
  face(0x654349,0,-.005,.437,.039,.011,.011)
  face(0xf6aa81,0,-.093,.385,.028,.026,.022)
  const smile=face(0x843f43,0,-.188,.355,1,1,1,new T.TorusGeometry(.104,.009,8,22,1.36))
  smile.rotation.z=-2.25
  const grin=face(0x631f32,0,-.19,.355,.097,.068,.022)
  const tongue=face(0xff8294,0,-.221,.369,.058,.027,.012)
  face(0x482d30,0,.336,-.005,.469,.236,.425)
  for(let i=0;i<4;i++){
    face(i%2?0x563637:0x482c30,-.119,.242+i*.072,.29-i*.044,.341-i*.023,.091,.105).rotation.z=.36-i*.052
    face(0x76504a,-.14,.262+i*.072,.381-i*.044,.215-i*.021,.014,.012).rotation.z=.36-i*.052
  }
  for(let i=0;i<3;i++)face(i===1?0x64413d:0x473035,.281,.269+i*.066,.26-i*.057,.183,.079,.089).rotation.z=-.53
  return {body,head,legs,arms,smile,grin,tongue};
}
