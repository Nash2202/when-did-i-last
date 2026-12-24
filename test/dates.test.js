const test=require("node:test"),assert=require("node:assert"),fs=require("node:fs"),path=require("node:path");
// the date sums live in index.html, in the script marked "logic"
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8"),src=html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const{iso,days,move,span,ago,newest,status,tidy,matches,toText,fromText,valid}=new Function(src+";return{iso,days,move,span,ago,newest,status,tidy,matches,toText,fromText,valid}")();
const T="2026-12-24";
test("moving dates on",()=>{
  assert.equal(move("2026-01-31",1,"month"),"2026-02-28");
  assert.equal(move("2028-02-29",1,"year"),"2029-02-28");
  assert.equal(move("2026-12-24",2,"week"),"2027-01-07");
  assert.equal(move("2026-03-31",-1,"month"),"2026-02-28");
  assert.equal(move("2026-01-15",-3,"month"),"2025-10-15");
});
test("days between dates ignore the clocks changing",()=>{
  assert.equal(days("2026-03-28","2026-03-30"),2);
  assert.equal(days("2026-10-24","2026-10-26"),2);
});
test("today is the local date, even just after midnight",()=>assert.equal(iso(new Date(2026,5,1,0,5)),"2026-06-01"));
test("time in words",()=>{
  for(const[d,w]of[[2,"2 days"],[13,"13 days"],[14,"2 weeks"],[35,"5 weeks"],[60,"9 weeks"],[61,"2 months"],[92,"3 months"],[365,"1 year"],[366,"1 year"],[430,"14 months"],[730,"2 years"],[913,"2½ years"],[1100,"3 years"]])assert.equal(span(d),w,d+" days");
  assert.equal(ago(T,T),"Today");assert.equal(ago("2026-12-23",T),"Yesterday");
  assert.equal(ago("~2026-09-24",T),"About 3 months ago");assert.equal(ago("2026-11-19",T),"5 weeks ago");
  assert.equal(ago("~2025-12-24",T),"About a year ago");assert.equal(ago("2025-12-24",T),"A year ago");
});
test("due dates",()=>{
  const j=(last,every)=>status({log:[last],every},T);
  assert.equal(j("2026-11-24",[1,"month"]).text,"Due today");assert.equal(j("2026-11-24",[1,"month"]).due,true);
  assert.equal(j("2026-11-25",[1,"month"]).text,"Due tomorrow");assert.equal(j("2026-11-25",[1,"month"]).due,false);
  assert.equal(j("2026-11-23",[1,"month"]).text,"Due yesterday");assert.equal(j("2026-11-26",[1,"month"]).text,"Due in 2 days");
  assert.equal(j("2026-10-10",[1,"month"]).text,"Due 6 weeks ago");
  assert.equal(j("2026-06-24",[1,"year"]).part.toFixed(2),"0.50");
  assert.equal(j("2026-06-24",[1,"month"]).gap,"every month");
});
test("works out the usual gap from three dates, not two",()=>{
  assert.equal(status({log:["2026-12-01","2026-11-01"]},T).gap,undefined);
  const s=status({log:["2026-12-10","2026-10-22","2026-09-03"]},T);assert.equal(s.gap,"normally every 7 weeks");assert.equal(s.due,false);
  const late=status({log:["2026-09-01","2026-08-01","2026-07-01"]},T);assert.equal(late.due,true);assert.equal(late.text,"Longer than usual");
});
test("a job with no dates is never due",()=>assert.deepEqual(status({log:[],every:[1,"week"]},T),{part:0,due:false,text:""}));
test("names",()=>{
  assert.equal(tidy("When did I last… worm the dog?"),"Worm the dog");assert.equal(tidy("when did i last worm the dog"),"Worm the dog");
  assert.equal(tidy("  MOT the car "),"MOT the car");assert.equal(tidy("???"),"");
});
test("looking things up",()=>{
  for(const q of["descaled the coffee","coffee","desc","When did I last descale the coffee machine?",""])assert.ok(matches("Descale the coffee machine",q),q);
  for(const q of["worm","work","coffee table"])assert.ok(!matches("Descale the coffee machine",q),q);
  assert.ok(matches("Worm the dog","wormed the dog"));assert.ok(matches("Change a headlamp bulb H7","h7"));
});
test("a backup comes back the same",()=>{
  const l=[{name:"Worm the dog",every:[3,"month"],log:["2026-11-19","~2026-08-19"],note:"One tablet"},{name:"Bleed the radiators",every:null,log:[],note:""},{name:"Change a headlamp bulb",every:[1,"year"],log:["2026-01-02"],note:""}];
  assert.deepEqual(fromText(toText(l)),l);
  assert.deepEqual(fromText("Milk, bread\nhello"),[]);
  assert.deepEqual(fromText("X | every 0 days | 2026-13-45, 2026-02-30, 2026-02-28").map(j=>[j.every,j.log]),[[null,["2026-02-28"]]]);
});
test("one entry a day, and an exact date beats a rough one",()=>assert.deepEqual(newest(["2026-01-01","~2026-01-01","2026-03-01"]),["2026-03-01","2026-01-01"]));
