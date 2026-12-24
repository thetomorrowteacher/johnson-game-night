/* Black History Month: a real person for every day of February, in four weeks: the sky, makers, voices, movers. today.js shows them.
   Every sentence was checked on December 24, 2026 against the page named beside the person, and anything that page didn't say was left out.
   Keep it that way: a new line needs a source, a quote needs an exact one, and no photos or recordings unless somebody has checked who owns them.
   yr: the year the Banneker "visits". pic: a drawing in PICS below, about the story, never a likeness. */
(function(){
"use strict";
const WEEKS=["The sky","Makers","Voices","Movers"];
const P=[
/* asalh.org/about-us/a-century-of-black-history-commemorations-timeline */
{yr:1926,pic:"book",name:"Carter G. Woodson",text:"He was a historian who started Negro History Week in February 1926. February already had the birthdays of Frederick Douglass and Abraham Lincoln. Students and teachers later pushed to make it a whole month.",ask:"What should people remember about our family?"},
/* loc.gov/item/today-in-history/november-09 */
{yr:1791,pic:"clock",name:"Benjamin Banneker",text:"Our ship has his name. He built a clock entirely out of wood that kept time for decades, learned the stars by watching them, and put them in a yearly almanac. He sent the first one to Thomas Jefferson with a letter that called him out on slavery.",ask:"What would you put in a letter to a president?"},
/* airandspace.si.edu/stories/editorial/bessie-coleman-five-stories-you-may-not-know */
{yr:1921,pic:"plane",name:"Bessie Coleman",text:"Pilots in the United States told her no. So she learned French, moved to France, and on June 15, 1921 became the first African American woman to earn a pilot's license.",ask:"What would you learn a whole new language for?"},
/* nationalmuseum.af.mil fact sheet 197458 */
{yr:1917,pic:"wings",name:"Eugene Bullard",text:"He was the first African American military pilot, and he flew for France in 1917. In 1994, long after he died, the United States Air Force made him a second lieutenant.",ask:"Who should be thanked before it's too late?"},
/* tuskegee.edu/legacy/Tuskegee-Airmen-Facts.html */
{yr:1941,pic:"squad",name:"The Tuskegee Airmen",text:"About 1,000 Black pilots trained at Tuskegee between 1941 and 1946. They were America's first Black military airmen, and the fighters of the 332nd were known as the Red Tails.",ask:"What would our squadron be called?"},
/* nasa.gov/content/katherine-johnson-biography */
{yr:1962,pic:"orbit",name:"Katherine Johnson",text:"In 1962 a computer worked out John Glenn's trip around the Earth. The astronauts didn't quite trust the machine, so Glenn asked for her to run the same numbers by hand. Then he flew.",ask:"Whose word do you trust more than a computer's?"},
/* nasa.gov/history/sts-8-the-first-shuttle-night-launch-landing */
{yr:1983,pic:"shuttle",name:"Guion Bluford",text:"On August 30, 1983 he became the first African American in space, on the shuttle Challenger. It was also the first time a shuttle launched at night.",ask:"What would you take with you to space?"},
/* womenshistory.org/education-resources/biographies/mae-jemison, prologue.blogs.archives.gov/?p=31196 */
{yr:1992,pic:"star",name:"Mae Jemison",text:"Engineer, doctor, Peace Corps medical officer and a dancer all her life. In 1992 she became the first African American woman in space. Later she played a lieutenant on Star Trek: The Next Generation.",ask:"Which three jobs would you put together?"},
/* uspto.gov/learning-and-resources/journeys-innovation/historical-stories/courage-and-caution */
{yr:1916,pic:"signal",name:"Garrett Morgan",text:"He invented a hood for breathing in smoke, and in 1916 he wore it himself to lead a rescue in a tunnel under Lake Erie. Then he saw a crash on the road and patented a traffic signal with a step that stops everybody.",ask:"What problem do you see every day that needs an invention?"},
/* womenshistory.org/education-resources/biographies/madam-cj-walker */
{yr:1910,pic:"jar",name:"Madam C.J. Walker",text:"She was orphaned at seven and worked as a laundress and a cook. She started her hair product business with $1.25, and it grew to employ 40,000 people. She gave to others too, like $5,000 to the NAACP.",ask:"What business would you start with $1.25?"},
/* lemelson.mit.edu/resources/lewis-latimer */
{yr:1876,pic:"bulb",name:"Lewis Latimer",text:"He drew the blueprints for Alexander Graham Bell's telephone patent in 1876. Then he made a tougher carbon filament, so light bulbs lasted longer.",ask:"What in this room should work better than it does?"},
/* af.mil/News/Article-Display/Article/1707659 */
{yr:1956,pic:"globe",name:"Gladys West",text:"The Navy hired her in 1956. She programmed a computer to make an extremely accurate model of the Earth's shape, which was made to fit what became GPS. In 2018 she joined the Air Force's Space and Missile Pioneers Hall of Fame.",ask:"Where should the map take us next?"},
/* thehenryford.org/explore/blog/jerry-lawson-and-the-fairchild-channel-f-video-entertainment-system */
{yr:1976,pic:"game",name:"Jerry Lawson",text:"Tonight's games owe him one. He ran engineering for the Channel F, a home video game system from 1976, and helped invent the cartridge you could swap for another game.",ask:"What game would you put on your own cartridge?"},
/* constitutioncenter.org/blog/the-story-behind-the-frederick-douglass-birthday-celebration, rediscovering-black-history.blogs.archives.gov/2024/02/14 */
{yr:1845,pic:"quill",name:"Frederick Douglass",text:"He was born into slavery and never knew his birthday, so he kept it on Valentine's Day. He escaped, wrote the story of his life in 1845, and helped run a newspaper called The North Star.",ask:"If you could choose your own birthday, which day would it be?"},
/* uspto.gov/kids/lonnie-johnson; the year: history.com/this-day-in-history/may-27 */
{yr:1982,pic:"soaker",name:"Lonnie Johnson",text:"He was a NASA engineer working on a new heat pump when a stream of water shot across his bathroom. That gave him the idea for the Super Soaker. In high school he had already won a science fair with a robot he designed himself.",ask:"What's the best thing you ever found by accident?"},
/* nps.gov/people/phillis-wheatley.htm */
{yr:1773,pic:"quill",name:"Phillis Wheatley",text:"She was enslaved as a child and brought to Boston. In 1773 her poems came out as a book, one of the first by a Black person in America, and the first by an enslaved Black woman.",ask:"Make up two lines that rhyme about tonight."},
/* poets.org/poet/langston-hughes */
{yr:1926,pic:"page",name:"Langston Hughes",text:"He worked as a cook, a launderer and a busboy while he wrote. His first book of poems, The Weary Blues, came out in 1926. He wrote about Black life in America, with jazz in it.",ask:"What song sounds like our house?"},
/* news.uchicago.edu/story/dunham-turned-anthropology-artistry */
{yr:1936,pic:"dance",name:"Katherine Dunham",text:"She studied anthropology in Chicago, then went to Jamaica, Martinique, Trinidad and Haiti to learn their dances. She put them on stage with her own company in 57 countries.",ask:"Show everybody the dance you'd take to another country."},
/* npr.org/2019/07/15/740459875 */
{yr:1939,pic:"harp",name:"Augusta Savage",text:"As a girl she made little figures from red clay. For the 1939 World's Fair she made The Harp, sixteen feet high, from the song “Lift Every Voice and Sing.” It was smashed when the fair ended. She said her monument would be the work of the young people she taught.",ask:"What have you taught somebody else?"},
/* gordonparksfoundation.org/gordon-parks/biography */
{yr:1948,pic:"camera",name:"Gordon Parks",text:"He bought a camera at a pawnshop and taught himself to use it. He became the first African American staff photographer at Life magazine, and in 1969 the first to write and direct a major Hollywood movie.",ask:"If you could keep one picture from this year, which one?"},
/* womenshistory.org/education-resources/biographies/ella-fitzgerald */
{yr:1934,pic:"mic",name:"Ella Fitzgerald",text:"She was seventeen and came to amateur night at the Apollo Theater to dance. Then she saw the other dancers and decided to sing instead. She won. Later she won fourteen Grammys.",ask:"When did plan B turn out better?"},
/* nps.gov/people/robert-smalls.htm */
{yr:1862,pic:"boat",name:"Robert Smalls",text:"One night in May 1862 he put on a captain's hat, gave the right signals, and sailed a Confederate ship past the forts of Charleston. Sixteen enslaved people were on board, his family too. Later he served five terms in Congress.",ask:"Who would you want on your ship?"},
/* nps.gov/people/harriet-tubman.htm */
{yr:1863,pic:"lantern",name:"Harriet Tubman",text:"She escaped slavery and went back into Maryland about thirteen times to bring out family and friends. She was a scout, a spy, a nurse and a cook for the army. The Combahee River raid of June 1863 freed more than 700 people.",ask:"Who would you go back for?"},
/* womenshistory.org/node/123 */
{yr:1955,pic:"bus",name:"Claudette Colvin",text:"She was fifteen. In February her school taught Black history all month, and days later she refused to give up her seat on a Montgomery bus, nine months before Rosa Parks. She also spoke in the court case that ruled bus segregation illegal.",ask:"What did you learn that changed what you do?"},
/* womenshistory.org/education-resources/biographies/wilma-rudolph */
{yr:1960,pic:"medal",name:"Wilma Rudolph",text:"She had polio as a child and wore a leg brace, and her family massaged her leg. In 1960 she became the first American woman to win three track and field golds at one Olympics. She wouldn't go to her own parade unless it was integrated.",ask:"Who helped you get back on your feet?"},
/* nps.gov/people/shirley-chisholm.htm */
{yr:1972,pic:"podium",name:"Shirley Chisholm",text:"She was the first Black woman elected to the United States Congress. In 1972 she became the first Black candidate to seek a major party's nomination for president. Her slogan was “Unbought and Unbossed.”",ask:"What would your slogan be?"},
/* npr.org/2021/02/22/970292302 */
{yr:1963,pic:"signs",name:"Bayard Rustin",text:"He organized the 1963 March on Washington. They expected about 90,000 people, and an estimated 250,000 came. He had taught nonviolence long before the world knew Dr. King, and he was a mentor to him.",ask:"Who does the work here that nobody sees?"},
{yr:0,pic:"mirror",name:"Somebody you know",text:"The last story of the month isn't in our books. It's yours. Pick somebody in the family, alive or gone, who did something hard, and tell everybody about it.",ask:"What will people say about us in a hundred years?"},
/* history.com/this-day-in-history/february-29/mcdaniel-wins-oscar */
{yr:1940,pic:"mic",name:"Hattie McDaniel",text:"It happened on a leap day. On February 29, 1940 she became the first African American to win an Oscar. She was a singer too, and one of the first African American women to sing on the radio in the United States.",ask:"What would you do with one extra day?"}
];
/* ---------- the drawings: 100 by 100 ---------- */
const s='stroke="#15130e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"',g=(x,w)=>`<g ${s}${w?` stroke-width="${w}"`:""}>${x}</g>`,Y="#f0b431",W="#fff3d6",R="#d3452c",B="#3a7bd5",G="#2f9a5a",V="#7a3fb0",D="#2a2438",O="#a55f2b";
const PICS={
  book:g(`<path d="M50 28Q32 16 12 22V76Q32 70 50 82Q68 70 88 76V22Q68 16 50 28Z" fill="${W}"/><path d="M50 28V82M22 36q10-2 18 3M22 50q10-2 18 3M60 39q8-5 18-3M60 53q8-5 18-3" fill="none"/>`),
  clock:g(`<path d="M24 90V34Q24 10 50 10Q76 10 76 34V90Z" fill="${O}"/><circle cx="50" cy="38" r="19" fill="${W}"/><path d="M50 38V26M50 38L60 43" fill="none"/><path d="M40 66H60V84H40Z" fill="${D}"/><circle cx="50" cy="76" r="5" fill="${Y}"/>`),
  plane:g(`<path d="M14 54H78Q90 54 90 44Q80 40 66 42L30 40L18 28H10Z" fill="${R}"/><path d="M34 20H76V28H34ZM30 60H74V68H30Z" fill="${Y}"/><path d="M42 28V60M66 28V60M92 28V62M56 68v8" fill="none"/><circle cx="56" cy="80" r="6" fill="${D}"/>`),
  wings:g(`<path d="M42 44Q22 22 4 30Q10 58 42 62ZM58 44Q78 22 96 30Q90 58 58 62Z" fill="${W}"/><path d="M16 38Q30 40 40 50M84 38Q70 40 60 50" fill="none"/><circle cx="50" cy="52" r="16" fill="${Y}"/><path d="M50 43l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z" fill="${R}"/>`),
  squad:g([[50,30],[24,58],[76,58]].map(([x,y])=>`<path d="M${x} ${y-20}L${x+5} ${y-6}L${x+20} ${y+4}V${y+10}L${x+5} ${y+7}L${x+4} ${y+18}H${x-4}L${x-5} ${y+7}L${x-20} ${y+10}V${y+4}L${x-5} ${y-6}Z" fill="#cfd3dc"/><path d="M${x-5} ${y+10}h10l-1 8h-8z" fill="${R}"/>`).join(""),3),
  orbit:g(`<circle cx="50" cy="52" r="22" fill="${B}"/><path d="M36 42q10-6 16 2t-6 12-10-6zM56 60q8-4 12 0-4 8-10 8z" fill="${G}"/><path d="M12 66Q2 46 50 34Q98 26 90 44Q82 60 44 74" fill="none" stroke="${Y}" stroke-dasharray="8 7"/><path d="M12 58l12 6-4 12-12-6z" fill="${W}"/>`),
  shuttle:g(`<path d="M50 6Q64 18 64 40V72H36V40Q36 18 50 6Z" fill="${W}"/><path d="M36 48L18 74H36ZM64 48L82 74H64Z" fill="${W}"/><path d="M44 24H56V32H44Z" fill="${D}"/><path d="M40 74H60L56 94L50 84L44 94Z" fill="${Y}"/><path d="M50 42V66" fill="none"/>`),
  star:g(`<circle cx="50" cy="42" r="30" fill="${W}"/><path d="M28 40Q28 24 50 24Q72 24 72 40Q72 56 50 56Q28 56 28 40Z" fill="${D}"/><path d="M36 38q4-8 12-9" fill="none" stroke="#fff"/><path d="M22 94Q22 70 50 72Q78 70 78 94Z" fill="#e8743b"/><path d="M50 78l3 5 6 1-4 4 1 6h-12l1-6-4-4 6-1z" fill="${Y}"/>`),
  signal:g(`<path d="M46 60H54V94H46Z" fill="#8b90a0"/><path d="M34 6H66V64H34Z" fill="${D}"/><circle cx="50" cy="18" r="7" fill="${R}"/><circle cx="50" cy="35" r="7" fill="${Y}"/><circle cx="50" cy="52" r="7" fill="${G}"/><path d="M12 28H34M66 28H88" stroke-width="8"/>`),
  jar:g(`<path d="M24 40H76V84Q76 90 70 90H30Q24 90 24 84Z" fill="${V}"/><path d="M20 24H80V40H20Z" fill="${Y}"/><path d="M34 52H66V76H34Z" fill="${W}"/><path d="M42 64q4-8 8 0t8 0" fill="none"/>`),
  bulb:g(`<path d="M36 66Q20 54 22 36Q26 10 50 10Q74 10 78 36Q80 54 64 66V74H36Z" fill="#ffe28a"/><path d="M38 74H62V84H38ZM42 84H58L54 92H46Z" fill="#8b90a0"/><path d="M42 66V44l5 6 3-8 3 8 5-6V66" fill="none" stroke="${R}"/>`),
  globe:g(`<circle cx="50" cy="50" r="34" fill="${B}"/><path d="M50 16Q28 50 50 84Q72 50 50 16ZM16 50H84M22 32H78M22 68H78" fill="none" stroke="${W}" stroke-width="3"/><path d="M62 24Q76 24 76 38Q76 48 62 64Q48 48 48 38Q48 24 62 24Z" fill="${R}"/><circle cx="62" cy="38" r="5" fill="${W}"/>`),
  game:g(`<path d="M20 12H80V72H20Z" fill="${Y}"/><path d="M28 20H72V48H28Z" fill="${W}"/><path d="M34 72H66V88H34Z" fill="${D}"/><path d="M42 76v8M50 76v8M58 76v8" stroke="${Y}" stroke-width="3"/><path d="M36 40V30H42V40M50 28h12v8H50z" fill="${R}"/><path d="M30 58H70" fill="none"/>`),
  quill:g(`<path d="M84 8Q40 12 32 60L26 78L40 66Q82 62 84 8Z" fill="${W}"/><path d="M76 18Q50 36 26 78L18 90" fill="none"/><path d="M50 74H84V92H50Z" fill="${B}"/><path d="M56 66H78V74H56Z" fill="${D}"/>`),
  soaker:g(`<path d="M18 44H76V60H46L42 84H26L30 60H18Z" fill="${G}"/><path d="M34 22H66Q70 22 70 28V44H30V28Q30 22 34 22Z" fill="${Y}"/><path d="M76 48H86V56H76Z" fill="#e8743b"/><path d="M90 46l6-6M91 52h7M90 58l6 6" stroke="${B}"/>`),
  page:g(`<path d="M20 10H70V90H20Z" fill="${W}"/><path d="M30 24H56M30 36H60M30 48H50" fill="none"/><path d="M66 78V44L88 38V72" fill="none" stroke-width="6"/><ellipse cx="59" cy="80" rx="9" ry="7" fill="${V}"/><ellipse cx="81" cy="74" rx="9" ry="7" fill="${V}"/>`),
  dance:g(`<path d="M50 34Q34 44 30 62Q18 78 10 88Q50 98 90 86Q76 76 68 60Q64 42 50 34Z" fill="${R}"/><path d="M26 76Q50 88 76 74M20 84Q50 96 82 82" fill="none" stroke="${Y}"/><circle cx="50" cy="20" r="11" fill="${O}"/><path d="M42 40Q24 34 18 14M58 40Q78 38 86 20" fill="none" stroke="${O}" stroke-width="8"/>`),
  harp:g(`<path d="M20 90H84V80H34Q22 50 26 14Q60 8 82 34L76 42Q58 22 36 24Q34 54 46 80" fill="${Y}"/><path d="M44 28V74M54 30V78M64 34V78M73 42V78" fill="none" stroke-width="3"/>`),
  camera:g(`<path d="M10 32H30L36 20H64L70 32H90V80H10Z" fill="${D}"/><path d="M10 42H90" stroke="#8b90a0"/><circle cx="50" cy="56" r="19" fill="#8b90a0"/><circle cx="50" cy="56" r="11" fill="${B}"/><circle cx="46" cy="52" r="3" fill="#fff" stroke="none"/><path d="M74 36h8" stroke="${Y}"/>`),
  mic:g(`<path d="M34 10H66Q72 10 72 18V44Q72 54 62 54H38Q28 54 28 44V18Q28 10 34 10Z" fill="#cfd3dc"/><path d="M28 24H72M28 36H72M42 10V54M58 10V54" fill="none"/><path d="M46 54H54V80H46Z" fill="#8b90a0"/><path d="M28 80H72V90H28Z" fill="${D}"/>`),
  boat:g(`<path d="M6 60H94L82 82H18Z" fill="${D}"/><path d="M22 44H70V60H22Z" fill="${W}"/><path d="M36 18H46V44H36Z" fill="${R}"/><circle cx="76" cy="56" r="15" fill="${O}"/><path d="M76 41V71M61 56H91" fill="none"/><path d="M4 90q8-7 16 0t16 0 16 0 16 0 16 0 12 0" fill="none" stroke="${B}"/><path d="M41 12q-8-4-4-10" fill="none"/>`),
  lantern:g(`<path d="M34 22Q50 -4 66 22" fill="none"/><path d="M32 22H68L72 34H28Z" fill="${O}"/><path d="M32 34H68L72 78H28Z" fill="#ffe28a"/><path d="M26 78H74V90H26Z" fill="${O}"/><path d="M50 44Q62 58 50 72Q38 58 50 44Z" fill="#e8743b"/>`),
  bus:g(`<path d="M8 24Q8 18 14 18H84Q92 18 92 28V74H8Z" fill="${Y}"/><path d="M16 28H32V46H16ZM38 28H54V46H38ZM60 28H84V46H60Z" fill="${W}"/><path d="M8 56H92" fill="none" stroke="${G}"/><circle cx="28" cy="76" r="10" fill="${D}"/><circle cx="72" cy="76" r="10" fill="${D}"/>`),
  medal:g(`<path d="M26 6H44L56 40H42ZM74 6H56L44 40H58Z" fill="${B}"/><circle cx="26" cy="66" r="17" fill="${Y}"/><circle cx="74" cy="66" r="17" fill="${Y}"/><circle cx="50" cy="62" r="22" fill="${Y}"/><text x="50" y="72" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="28" stroke="none" fill="#15130e">1</text>`),
  podium:g(`<path d="M22 44H78L70 92H30Z" fill="${O}"/><path d="M16 34H84V44H16Z" fill="${O}"/><path d="M50 34V18" fill="none"/><path d="M44 6H56V20H44Z" fill="${D}"/><path d="M50 54l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z" fill="${Y}"/>`),
  signs:g(`<path d="M26 40V94M52 30V94M78 42V94" fill="none" stroke="${O}" stroke-width="6"/><path d="M8 20H42V46H8Z" fill="${W}"/><path d="M34 6H70V34H34Z" fill="${Y}"/><path d="M62 24H94V50H62Z" fill="${W}"/><path d="M14 30H36M14 38H30M42 16H62M42 25H56M68 34H88M68 42H82" fill="none" stroke-width="3"/>`),
  mirror:g(`<ellipse cx="50" cy="42" rx="32" ry="36" fill="${Y}"/><ellipse cx="50" cy="42" rx="23" ry="27" fill="#bfe6f2"/><path d="M40 30l10-10M40 44l22-22" stroke="#fff"/><path d="M44 78H56V94H44Z" fill="${Y}"/>`)
};
/* on a gold coin, with the year on a ribbon; k: without the ribbon, for the small one on the dashboard */
const coin=(pic,yr,small)=>`<svg viewBox="${small?"0 0 200 200":"0 0 420 330"}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(${small?"100 100":"210 146"}) scale(${small?.66:1})"><circle r="140" fill="#f0b431" ${s.replace('"4"','"7"')}/><circle r="118" fill="#3b2a6b" ${s.replace('"4"','"5"')}/><circle r="129" fill="none" stroke="#fff3d6" stroke-width="4" stroke-dasharray="2 15" stroke-linecap="round"/><g transform="translate(-80 ${small?-80:-92}) scale(1.6)">${PICS[pic]||""}</g></g>${small||!yr?"":`<g transform="translate(210 268)"><path d="M-150 -16H-104V34H-150L-134 9ZM150 -16H104V34H150L134 9Z" fill="#a3281a" ${s.replace('"4"','"6"')}/><path d="M-116 -30H116V22H-116Z" fill="#d3452c" ${s.replace('"4"','"6"')}/><text y="10" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="42" fill="#fff3d6">${yr}</text></g>`}</svg>`;
const week=n=>Math.min(3,Math.floor((n-1)/7));
const api={P,WEEKS,week,coin,PICS};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else window.GN_HISTORY=api;
})();
