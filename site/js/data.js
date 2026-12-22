// Static game data: eras, devices, research, staff, perks.
const ERAS = [null,
 {n:'Brick and Flip', y:'1996', mat:'#1b7f8f', deep:'#0d4650', body:'#8f949e', trim:'#33363d', pcb:'#1f6e3c', glow:'#9be36b', chip:'16-bit chip', cell:'Ni-MH battery'},
 {n:'Y2K', y:'2001', mat:'#e2672a', deep:'#7a2c0a', body:'#4db4e6', trim:'#dfe5ea', pcb:'#1b7a55', glow:'#5fd8ff', chip:'32-bit chip', cell:'Li-ion battery'},
 {n:'Smartphone Dawn', y:'2008', mat:'#3b5a78', deep:'#1a2c3e', body:'#1b1c20', trim:'#c9cdd3', pcb:'#14507a', glow:'#6db7ff', chip:'Mobile SoC', cell:'Li-po battery'},
 {n:'Slab Age', y:'2014', mat:'#c43d4e', deep:'#631a26', body:'#d5d8dc', trim:'#9aa0a8', pcb:'#17335c', glow:'#ffffff', chip:'64-bit SoC', cell:'Fast-charge battery'},
 {n:'Modern', y:'2024', mat:'#4a7a4e', deep:'#1f3b22', body:'#4b5560', trim:'#2a2e34', pcb:'#101418', glow:'#ff7ad1', chip:'3 nm SoC', cell:'Silicon battery'},
 {n:'Near Future', y:'2035', mat:'#8f7fc0', deep:'#40336b', body:'#eceff3', trim:'#7fe3ea', pcb:'#e6eaee', glow:'#39e6f0', chip:'AI core', cell:'Solid-state cell'},
 {n:'Far Future', y:'2070', mat:'#24519c', deep:'#0f2450', body:'#9fd8ff', trim:'#e9b949', pcb:'#1a2350', glow:'#6f9dff', chip:'Quantum chip', cell:'Fusion cell'},
 {n:'Beyond', y:'????', mat:'#3a1f3f', deep:'#170a1b', body:'#1a1420', trim:'#f0c35a', pcb:'#1b0f22', glow:'#ff5fa8', chip:'Living core', cell:'Antimatter cell'}];

// k key, n name, a..b eras, v value multiplier, m model names from era a
const DEVS = [
 {k:'phone',n:'Phones',a:1,v:1,m:['Clamshell C1','Slidr S2','Touch One','Slab Pro','Fold X','Scroll R','Prism','Symbiote']},
 {k:'pc',n:'PCs',a:1,v:1.7,m:['Beige Box','Jellybean Tower','Midnight ATX','Window Beast','Glacier RGB','Cortex Cube','Qubit Tower','Singularity']},
 {k:'console',n:'Consoles',a:1,v:1.35,m:['Cart 64','Disc Cube','Arc 360','Slab Station','Wingtower','Cloud Puck','Holo Hex','Reality Engine']},
 {k:'laptop',n:'Laptops',a:1,v:2.1,m:['Luggable 95','Candy Book','Widebook','Air Thin','Creator 16','Duo Book','Light Book','Thought Slate']},
 {k:'handheld',n:'Handhelds',a:2,v:1.2,m:['Pocket Color','Dual Play','Vista Go','Swap Deck','Flex Deck','Holo Pad','Dream Deck']},
 {k:'camera',n:'Cameras',a:2,v:1.5,m:['Snap 2MP','Zoomer 10','Mirrorless M','Action 8K','Lightfield','Memory Eye']},
 {k:'music',n:'Music players',a:2,v:.9,m:['Discjog','Click Wheel','Nano Touch','Hi-Fi Vault','Aura Crystal']},
 {k:'tablet',n:'Tablets',a:3,v:1.8,m:['Pad One','Pad Air','Pad Studio','Paper Thin','Glass Sheet','Portal']},
 {k:'watch',n:'Watches',a:4,v:1.4,m:['Pulse','Pulse Ultra','Skin Band','Chrono Holo','Heartbeat']},
 {k:'earbuds',n:'Earbuds',a:4,v:1.1,m:['Airdrops','Airdrops Pro','Translate Buds','Neural Buds','Whisper Seeds']},
 {k:'headset',n:'Headsets',a:5,v:2.6,m:['VR One','AR Glasses','Halo Visor','Mind Crown']},
 {k:'drone',n:'Drones',a:5,v:2.3,m:['Quad Cam','Hexa Lift','Ion Glider','Wisp']},
 {k:'tv',n:'TVs',a:1,v:1.9,m:['Tube 14','Silver Tube','Flat Panel','Curve 4K','Gallery TV','Clear View','Window','Portal Wall']},
 {k:'speaker',n:'Speakers',a:4,v:1.2,m:['Boom One','Talkback','Room Sense','Sound Prism','Choir']}];
// Phones come in four forms per era. Form 0 is the name in the list above.
const PHONES = [0,
 [['Clamshell C1','flip phone with a stubby antenna'],['Brick 100','tall brick with rubber keys and a fat antenna'],['Bar 32','rounded candy bar with a tiny green screen'],['Pocket Office','sideways clamshell with a full keyboard inside']],
 [['Slidr S2','slider with a hidden keypad'],['Razor V','ultra-thin metal flip with an outer screen'],['Messenger Q','wide phone with a full keyboard under the screen'],['Swivel','screen that spins to show a keyboard']],
 [['Touch One','glass touchscreen with one round home button'],['Typo Slide','touchscreen that slides sideways to a keyboard'],['Stylus Pro','square-shouldered touch phone with a stylus'],['Tuff Touch','rubber-armored outdoor phone with screws showing']],
 [['Slab Pro','aluminum slab with thin side bezels'],['Note Max','huge phone with a pen that slides inside'],['Pop C','small colorful plastic phone'],['Shutter 41','camera phone with a giant round lens']],
 [['Fold X','book-style folding phone'],['Flip Z','clamshell folding phone with a cover screen'],['Ultra T','titanium flagship with a huge camera plateau'],['Rogue G','gaming phone with a fan, vents and shoulder triggers']],
 [['Scroll R','phone whose screen rolls out sideways'],['Trio','phone that unfolds twice into three panels'],['Clear One','see-through glass phone with visible insides'],['Feather','portless phone as thin as a card']],
 [['Prism','crystal phone with gold rails'],['Halo Ring','ring that projects a floating screen'],['Card Zero','metal card with an edge-to-edge light field'],['Orbit','puck with a hologram dome']],
 [['Symbiote','soft living phone with glowing veins'],['Quicksilver','liquid metal phone that ripples'],['Shard','floating crystal splinter'],['Oracle','smooth black stone with one eye']]];
const FORMS = ['', 'b', 'c', 'd'];
DEVS.forEach(d => d.b = d.a + d.m.length - 1);
const DEV = Object.fromEntries(DEVS.map(d => [d.k, d]));
const MODELS = [];
for (let e = 1; e <= 8; e++) DEVS.forEach((d, i) => { if (e < d.a || e > d.b) return; if (d.k === 'phone') PHONES[e].forEach((p, f) => MODELS.push({id: 'phone' + e + FORMS[f], k: 'phone', e, i: 0, f, n: p[0], d: p[1], v: [1, 1.15, .85, 1.3][f]})); else MODELS.push({id: d.k + e, k: d.k, e, i, f: 0, n: d.m[e - d.a], v: d.v}); });
const MOD = Object.fromEntries(MODELS.map(m => [m.id, m]));

// ---- parts catalogue: 10 categories x 8 eras x 4 makers
const CATS = {
 chip:{n:'Processor',t:['16-bit core','32-bit core','Mobile SoC','64-bit SoC','3 nm SoC','AI core','Quantum chip','Living core']},
 gpu:{n:'Graphics',t:['2D blitter','3D accelerator','Shader card','Compute card','Ray tracer','Neural renderer','Photon engine','Reality engine']},
 ram:{n:'Memory',t:['4 MB SIMM','128 MB DDR','1 GB DDR2','4 GB DDR4','32 GB DDR5','1 TB stack','Qubit cache','Memory moss']},
 store:{n:'Storage',t:['Floppy disk','Hard disk','Flash chip','SATA SSD','NVMe SSD','Crystal drive','DNA drive','Time vault']},
 disp:{n:'Display',t:['Mono LCD','Color LCD','Touch LCD','Sharp IPS','120 Hz OLED','Rollable OLED','Light field','Living skin']},
 batt:{n:'Power',t:['Ni-MH pack','Li-ion pack','Li-po pouch','Fast-charge pouch','Silicon pouch','Solid-state cell','Fusion cell','Antimatter cell']},
 cam:{n:'Camera',t:['Pinhole sensor','2 MP sensor','5 MP sensor','12 MP sensor','200 MP sensor','Lens array','Photon trap','Memory eye']},
 cool:{n:'Cooling',t:['Tin heatsink','Copper sink','Heat pipe','Vapor chamber','Liquid loop','Cryo gel','Entropy sink','Zero point']},
 audio:{n:'Audio',t:['Beeper','Stereo speaker','Hi-fi DAC','Surround audio','Spatial audio','Bone conductor','Sound field','Telepathic voice']},
 shell:{n:'Body',t:['ABS plastic','Clear plastic','Gloss acrylic','Aluminum','Titanium','Ceramic','Aerogel glass','Star metal']}};
// p power, c share of price, d power draw and heat, r research cost, rare = rare parts
const MAKERS = [{n:'Pico',p:4,c:.02,d:3,r:0,rare:0,s:'Cheap and cool'},{n:'Norma',p:6.5,c:.045,d:5,r:.25,rare:0,s:'Solid all-rounder'},{n:'Apex',p:10,c:.09,d:9,r:.8,rare:0,s:'Fastest, but hot and hungry'},{n:'Oddly',p:8.5,c:.06,d:2.5,r:.6,rare:3,s:'Weirdly efficient'}];
const partId = (c, e, v) => c + e + v;
const part = id => { const m = /^([a-z]+)(\d)(\d)$/.exec(id), c = m[1], e = +m[2], v = +m[3]; return {id, c, e, v, n: MAKERS[v].n + ' ' + CATS[c].t[e - 1], ...{p: MAKERS[v].p, k: MAKERS[v].c, d: MAKERS[v].d}}; };
// slots each device uses, with how much buyers care about each stat
const USES = {
 phone:{chip:2,ram:1,store:1,disp:2,batt:2,cam:2,audio:1,shell:1}, pc:{chip:3,gpu:3,ram:2,store:1,batt:1,cool:2,shell:1}, console:{chip:2,gpu:3,ram:1,store:1,batt:1,cool:2,shell:1},
 laptop:{chip:2,gpu:1,ram:1,store:1,disp:2,batt:2,cool:1,audio:1,shell:1}, handheld:{chip:2,gpu:2,store:1,disp:2,batt:2,audio:1,shell:1}, camera:{chip:1,cam:4,store:1,disp:1,batt:1,shell:1},
 music:{chip:1,store:2,disp:1,batt:2,audio:4,shell:1}, tablet:{chip:2,ram:1,store:1,disp:3,batt:2,cam:1,audio:1,shell:1}, watch:{chip:1,disp:2,batt:3,audio:1,shell:2}, earbuds:{chip:1,batt:2,audio:4,shell:1},
 headset:{chip:2,gpu:2,disp:3,batt:1,cam:1,cool:1,audio:1,shell:1}, drone:{chip:1,store:1,batt:3,cam:3,shell:2}, tv:{chip:1,gpu:1,disp:4,batt:1,audio:2,shell:1}, speaker:{chip:1,batt:1,audio:5,cool:1,shell:1}};
const WALLS = [['Factory'],['Sunset','#ff8a5c','#5b2a86'],['Ocean','#0b3b5e','#36c5d8'],['Mint','#d6f7e6','#2f9c74'],['Candy','#ffd1e8','#e0488b'],['Night','#0b0d14','#5a6bff'],['Desert','#f3c98b','#a8452c'],['Forest','#17301f','#8fcf5a'],['Mono','#f2f2f2','#222222'],['Lava','#2a0905','#ff5a1f'],['Lilac','#efe3ff','#7a4bd1']];
const PATS = ['Plain','Stripes','Carbon','Dots','Camo','Waves','Checker','Circuit','Marble','Stars','Split','Flames'];
const EMBLEMS = ['None','Bolt','Ring','Star','Pear','Crown','Diamond','Cat','Rocket','Heart','Eye'];
const LOOKDEF = {color:'',fin:null,trim:'',glow:'',pcb:'',wall:0,pat:0,patc:'',logo:'',emb:0,logoc:'',rs:1,cams:0,cp:0};
const ADS = [{n:'Word of mouth',c:0,x:1,t:0},{n:'Flyers',c:30,x:1.5,t:180},{n:'TV spots',c:150,x:2.2,t:240},{n:'Worldwide show',c:600,x:3.5,t:300}];
const COLORS = [['Factory',''],['Bone','#ebe6da'],['Ink','#17181c'],['Tomato','#e2402f'],['Tangerine','#f58a1f'],['Lemon','#f2cf2e'],['Fern','#3f9a53'],['Lagoon','#1596a8'],['Cobalt','#2456d6'],['Grape','#7a45c9'],['Bubblegum','#f27bb0'],['Copper','#b8704a'],['Steel','#8d959f'],['Gold','#d9a93a'],['Snow','#f7f9fb'],['Navy','#1b2a57'],['Wine','#7a1f3a'],['Olive','#75793a'],['Mint','#9fe0c4'],['Peach','#ffb796'],['Lilac','#c3aef0'],['Sky','#8fcdf5'],['Cocoa','#5a3a2a'],['Neon','#c8ff2e']];
const FINISH = [['Factory',null],['Matte',[0,.85]],['Gloss',[0,.12]],['Metal',[.95,.28]],['See-through','x']];

// Research techs: cost in RP = c * g^level
const TECH = [
 {k:'belt',n:'Faster belts',d:'Factory lines run 25% faster',x:12,c:15,g:2.6},
 {k:'price',n:'Better marketing',d:'Everything sells for 20% more',x:12,c:20,g:2.7},
 {k:'cheap',n:'Bulk suppliers',d:'Line upgrades cost 6% less',x:8,c:30,g:3.1},
 {k:'lab',n:'Lab equipment',d:'Researchers work 35% faster',x:10,c:25,g:2.8},
 {k:'magnet',n:'Magnetic tweezers',d:'Parts snap from further away',x:3,c:20,g:6},
 {k:'driver',n:'Power driver',d:'Screws turn faster with a wider sweet spot',x:3,c:25,g:6},
 {k:'iron',n:'Steady iron',d:'Soldering forgives more wobble',x:3,c:30,g:6},
 {k:'scope',n:'Fault scanner',d:'Makes broken parts easier to spot',x:2,c:60,g:9},
 {k:'deal',n:'Parts dealer',d:'Every part costs 7% less to use',x:8,c:45,g:3.2},
 {k:'hype',n:'Hype team',d:'Ad campaigns last 20% longer',x:6,c:55,g:3.2},
 {k:'night',n:'Night shift',d:'Offline earnings last 3 hours longer',x:6,c:40,g:3.4},
 {k:'remote',n:'Remote control',d:'Offline earnings pay 10% more',x:5,c:60,g:3.6},
 {k:'orders',n:'Order board',d:'One more customer order at a time',x:2,c:120,g:12},
 {k:'salv',n:'Salvage crew',d:'Repairs give 1 more rare part',x:5,c:100,g:4.5},
 {k:'craft',n:'Master craft',d:'Hand-built devices sell for 50% more',x:8,c:35,g:3},
 {k:'auto',n:'Auto-upgrader',d:'Cheapest line upgrade is bought for you every 5 seconds',x:1,c:4000,g:1},
 {k:'tick',n:'Line milestones',d:'Milestone bonuses are 10% stronger',x:5,c:2500,g:5}];
const STAFF = [
 {k:'res',n:'Researchers',d:'Make research points every second',c:80,g:1.6},
 {k:'asm',n:'Assemblers',d:'+4% factory speed each',c:250,g:1.8},
 {k:'sale',n:'Salespeople',d:'+4% sale price each',c:400,g:1.8},
 {k:'fix',n:'Repair techs',d:'Find rare parts over time',c:2000,g:3.5},
 {k:'des',n:'Designers',d:'+6% order and hand-built rewards each',c:600,g:1.9}];
const RIVALS = ['Nokio Bros','Compaqt','Blueberry','Zonk','Pear Inc','Samsong','Gloogle','Omnicorp Prime'];
const PERKS = [
 {k:'cash',n:'Old money',d:'+50% income forever',x:20,c:2},
 {k:'rp',n:'Big brain',d:'+50% research forever',x:20,c:2},
 {k:'hands',n:'Muscle memory',d:'Models you built before are made for you as soon as you unlock them, at your best quality',x:1,c:4},
 {k:'seed',n:'Trust fund',d:'Start a new company with 100× more cash',x:4,c:3},
 {k:'skip',n:'Time machine',d:'Start one era later',x:4,c:6},
 {k:'rare',n:'Secret stash',d:'Double rare parts',x:3,c:5}];
const EVENTS = [
 {t:'A creator wants to review your newest device.',a:['Send it over','Income ×2 for 90 seconds',{b:[2,90]}],b:['Ask for a fee','Get 60 seconds of income',{s:60}]},
 {t:'Chip shortage! Suppliers are panicking.',a:['Buy scrap','Get 4 rare parts',{r:4}],b:['Wait it out','Get research points',{p:60}]},
 {t:'A school needs a big batch of devices.',a:['Sell at full price','Get 3 minutes of income',{s:180}],b:['Give a discount','Income ×1.5 for 4 minutes',{b:[1.5,240]}]},
 {t:'Someone left a crate of old gadgets at your door.',a:['Strip it for parts','Get 5 rare parts',{r:5}],b:['Study it','Get research points',{p:120}]},
 {t:'Your device showed up in a movie!',a:['Run ads','Income ×3 for 60 seconds',{b:[3,60]}],b:['Sell the prop','Get 2 minutes of income',{s:120}]},
 {t:'A rival engineer wants to join you.',a:['Hire them','Get research points',{p:180}],b:['Ask for secrets','Get 3 rare parts',{r:3}]}];

// ---- headquarters
const OFFICE = [{n:'Garage',g:5,f:'#8b8f94',w:'#b5a68f'},{n:'Shop',g:6,f:'#b98a5a',w:'#e8dcc4'},{n:'Loft office',g:7,f:'#a7683f',w:'#b5553c'},{n:'Studio',g:8,f:'#d8dce0',w:'#f2f4f6'},{n:'Campus',g:9,f:'#c9b491',w:'#5f8f63'},{n:'Skyscraper',g:10,f:'#3a4452',w:'#7fa6c9'},{n:'Undersea lab',g:11,f:'#2f6f7a',w:'#154a5e'},{n:'Orbital station',g:12,f:'#e4e7ec',w:'#1a1d33'}];
const officeCost = t => 40 * Math.pow(11, t) * 2.5e4;
const FLOORS = ['', '#b98a5a', '#2f3339', '#e9ecef', '#7a1f3a', '#2456d6', '#3f9a53', '#f2cf2e'], WALLC = ['', '#f7f9fb', '#e2402f', '#1596a8', '#7a45c9', '#17181c', '#ffb796', '#9fe0c4'];
// b: inc income %, rp research %, spd factory speed %, hand hand-built reward %
const FURN = [
 {k:'desk',n:'Work desk',e:1,c:20,b:'inc',v:2},{k:'shelf',n:'Parts shelf',e:1,c:35,b:'spd',v:2},{k:'plant',n:'Potted plant',e:1,c:12,b:'inc',v:1},{k:'lamp',n:'Floor lamp',e:1,c:18,b:'hand',v:2},{k:'rug',n:'Rug',e:1,c:15,b:'inc',v:1},{k:'bench',n:'Solder bench',e:1,c:70,b:'hand',v:4},{k:'coffee',n:'Coffee machine',e:1,c:90,b:'spd',v:3},
 {k:'belt',n:'Conveyor belt',e:2,c:60,b:'spd',v:4},{k:'arcade',n:'Arcade cabinet',e:2,c:80,b:'rp',v:3},{k:'sofa',n:'Sofa',e:2,c:50,b:'inc',v:3},{k:'board',n:'Whiteboard',e:2,c:70,b:'rp',v:4},{k:'vend',n:'Vending machine',e:2,c:95,b:'spd',v:4},
 {k:'server',n:'Server rack',e:3,c:80,b:'rp',v:5},{k:'case',n:'Trophy case',e:3,c:90,b:'inc',v:5},{k:'pong',n:'Ping pong table',e:3,c:70,b:'hand',v:5},{k:'print',n:'3D printer',e:3,c:110,b:'spd',v:6},
 {k:'arm',n:'Robot arm',e:4,c:100,b:'spd',v:8},{k:'tree',n:'Indoor tree',e:4,c:60,b:'inc',v:5},{k:'pod',n:'Nap pod',e:4,c:90,b:'rp',v:7},{k:'tank',n:'Fish tank',e:4,c:80,b:'inc',v:6},
 {k:'neon',n:'Neon sign',e:5,c:70,b:'inc',v:8},{k:'laser',n:'Laser cutter',e:5,c:110,b:'spd',v:10},{k:'car',n:'Show car',e:5,c:160,b:'inc',v:12},{k:'fount',n:'Fountain',e:5,c:120,b:'hand',v:12},
 {k:'bot',n:'Helper bot',e:6,c:90,b:'spd',v:12},{k:'holo',n:'Hologram table',e:6,c:120,b:'rp',v:14},{k:'dna',n:'Bio lab',e:6,c:140,b:'rp',v:16},
 {k:'tele',n:'Teleporter',e:7,c:130,b:'spd',v:20},{k:'react',n:'Fusion reactor',e:7,c:180,b:'inc',v:24},{k:'ufo',n:'Parked UFO',e:7,c:200,b:'hand',v:25},
 {k:'hole',n:'Pocket black hole',e:8,c:200,b:'rp',v:40},{k:'gate',n:'Time gate',e:8,c:260,b:'inc',v:45}];
const FURN_ = Object.fromEntries(FURN.map(f => [f.k, f])), BON = {inc:'income', rp:'research', spd:'factory speed', hand:'hand-built pay'};
const furnCost = (f, n) => 40 * Math.pow(11, f.e - 1) * f.c * 6 * Math.pow(1.75, n);

// ---- software: three operating systems and six apps per era. soft = 0-10 quality of its own era
const OS_NAMES = [0,['Keypad OS','Tonebox','Pocket Desk'],['Glide','Mosaic','Chirp OS'],['Ripple','Pane','Cascade'],['Orbit OS','Halcyon','Basalt'],['Crease','Folio','Nova UI'],['Lumen','Aether','Mindful'],['Photon','Lattice','Eventide'],['Dreamstate','Chorus','The Quiet']];
const OSES = OS_NAMES.flatMap((l, e) => l ? l.map((n, v) => ({id: 'os' + e + v, e, v, n, soft: [4.5, 7, 9][v], slots: [2, 3, 4][v] + (e > 3 ? 1 : 0)})) : []);
const OS_ = Object.fromEntries(OSES.map(o => [o.id, o]));
const APP_NAMES = [0,['Memo Pad','Calculator','Block Snake','Alarm','Phone Book','Ringtones'],['Snapshot','Web Peek','Pocket Arcade','Tunes','Chat Bubble','Planner'],['Maps','App Shop','Mail','Bird Fling','Weather','Video Tube'],['Snapgrid','Rides','Pay','Stream Box','Fit Track','Candy Pop'],['Shorts','AI Helper','Photo Magic','Battle Drop','Mindful','Translate'],['Dream Log','Smart Home','AR Places','Tutor','Health Scan','Co-Pilot'],['Holo Call','Time Capsule','Star Maps','Skill Load','Mood Paint','Swarm'],['Memory Swap','Wish','Parallel','Soul Sync','Oracle','Nothing']];
const APPS = APP_NAMES.flatMap((l, e) => l ? l.map((n, i) => ({id: 'app' + e + i, e, i, n, soft: .5 + i * .16, svc: 1 + i * .35})) : []); // first two of each era are free
const APP_ = Object.fromEntries(APPS.map(o => [o.id, o]));
