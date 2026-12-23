
/* ---------------- turns ---------------- */
async function endTurn(){if(busy||st.done&&!st.done.ack)return;if(myPend().length){openDec(myPend()[0]);return}if(await hotEnd())return;ptTick();busy=true;sel=null;preview=null;msgClearTurn();panel();
 const T=tf();markSig();const repLab=T>1?`The year ${st.year}`:`${SEAS[st.season]} ${st.year}`;repStart();
 for(const a of st.armies.filter(a=>a.f===st.player&&a.path&&a.path.length))await march(a);
 {const cam0={x:cam.x,y:cam.y,z:cam.z};for(const f of Object.keys(F))if(!isHuman(f)&&f!=='free'&&alive(f))await aiTurn(f);if(followOn()&&!quickOn()&&(cam.x!==cam0.x||cam.y!==cam0.y)){cam.x=cam0.x;cam.y=cam0.y;cam.z=cam0.z;if(cv)clampCam();need=true}}aiAmbush();await afterBattle();
 await navalBattles();
 upkeep(T);unrestTurn(T);research(T);await nationsTurn(T);await politicsTurn(T);folTurn();agEnsure();agTurn();aiAgents();aiAgitators();
 if(T>1){st.year++;st.season=1}else{st.season=(st.season+1)%4;if(st.season===0)st.year++}st.turn++;
 for(const a of st.armies){a.mp=mpOf(a);a.sup=supplyOf(a).k}
 sieges();await aiDiplomacy();await aiAmbitions();
 say(T>1&&tf()>1?`The year ${st.year}. Peace holds, so a year passes each turn.`:`${SEAS[st.season]} ${st.year} begins.`,st.player);
 await events();await callsTurn();await fameTurn();await missionsTurn();brigTurn();diseaseTurn();infTurn();await houseTurn();await afterBattle();finRoll();
 checkAims();checkEnd();try{honSeason()}catch(e){}save();await backupNudge();busy=false;histRec();panel();hotAfterWorld();repEnd(repLab);sfx('season');qAfterTurn()}
const goldCap=f=>900+70*(countProv()[f]||0);
const dif=()=>st&&st.diff!=null?st.diff:1,aiMul=f=>isHuman(f)?1:[.8,1,1.25][dif()];