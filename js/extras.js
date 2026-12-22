// Parts, add-ons and know-how that belong to one kind of device. Each kind gets its own research section.
// Words used for the special parts of each device, by part category. They sit above the shared makers.
const SPEC = {
 phone: ['Pocketline', {chip: 'Pocket', disp: 'Bright-edge', batt: 'All-day', cam: 'Night-eye', ram: 'Quick-tap', store: 'Deep-pocket', audio: 'Clear-call', shell: 'Drop-proof'}],
 pc: ['Towerworks', {chip: 'Overclocked', gpu: 'Twin-fan', ram: 'Matched', cool: 'Big-tower', store: 'Rack-mount', batt: 'Gold-rated', shell: 'Tool-free'}],
 console: ['Couchcore', {chip: 'Player-one', gpu: 'Sixty-frame', ram: 'No-lag', cool: 'Whisper', store: 'Big-library', batt: 'Steady', shell: 'Kid-proof'}],
 laptop: ['Lidlight', {chip: 'Low-power', disp: 'Sun-readable', batt: 'Long-haul', ram: 'Snap-in', gpu: 'Slim', cool: 'Silent', store: 'Shockproof', audio: 'Desk-fill', shell: 'Feather'}],
 handheld: ['Thumbworks', {chip: 'Pocket-play', gpu: 'Pixel-push', disp: 'Glare-free', batt: 'Road-trip', store: 'Cartridge', audio: 'Bleep', shell: 'Grip'}],
 camera: ['Shutterby', {cam: 'Full-frame', chip: 'Fast-focus', store: 'Burst', disp: 'Flip-out', batt: 'Thousand-shot', shell: 'Weatherproof'}],
 music: ['Tapeworm', {audio: 'Studio', batt: 'Weekend', store: 'Endless-album', chip: 'Skip-free', disp: 'Cover-art', shell: 'Clip-on'}],
 tablet: ['Slatehouse', {disp: 'Paper-feel', chip: 'Split-screen', batt: 'Flight-long', ram: 'Many-app', store: 'Sketchbook', cam: 'Table-call', audio: 'Quad', shell: 'Kickstand'}],
 watch: ['Tickworks', {batt: 'Week-long', disp: 'Always-on', shell: 'Scratchproof', chip: 'Tiny', audio: 'Tap-tone'}],
 earbuds: ['Earwise', {audio: 'Noise-hush', batt: 'All-shift', chip: 'Quick-pair', shell: 'Never-fall'}],
 headset: ['Facefirst', {disp: 'Wide-view', gpu: 'No-blur', chip: 'Hand-track', batt: 'Hip-pack', cam: 'See-through', cool: 'Dry-face', audio: 'Around-you', shell: 'Soft-strap'}],
 drone: ['Skyhook', {batt: 'Long-hover', cam: 'Steady-cam', shell: 'Crash-proof', chip: 'Find-home', store: 'Black-box'}],
 tv: ['Wallflower', {disp: 'Deep-black', audio: 'Room-shake', gpu: 'Sport-smooth', chip: 'Instant-on', batt: 'Low-bill', shell: 'Thin-frame'}],
 speaker: ['Boomhouse', {audio: 'Deep-bass', chip: 'Good-listener', cool: 'Quiet', batt: 'Party-long', shell: 'Splashproof'}]};
const DEV1 = {phone: 'Phone', pc: 'PC', console: 'Console', laptop: 'Laptop', handheld: 'Handheld', camera: 'Camera', music: 'Music player', tablet: 'Tablet', watch: 'Watch', earbuds: 'Earbud', headset: 'Headset', drone: 'Drone', tv: 'TV', speaker: 'Speaker'};
const SPECV = {}; Object.keys(SPEC).forEach(k => { SPECV[k] = MAKERS.length; MAKERS.push({n: SPEC[k][0], p: 11.2, c: .07, d: 5.5, r: 1, rare: 0, s: 'Made only for ' + DEV[k].n, k}); });
// Special parts carry the device's own word instead of a maker's name
{ const base = part; part = id => { const p = base(id), M = MAKERS[p.v]; if (M.k) p.n = (SPEC[M.k][1][p.c] || M.n) + ' ' + CATS[p.c].t[p.e - 1]; return p; }; }

// Add-ons. "Name:effect:line", two per era, starting at the device's first era.
// Effects: a part category raises that stat, hype = louder launches, price = sells for more, cheap = costs less, want = more buyers
const EX_TXT = {
 phone: `Pull-out antenna:audio:Extends with a very satisfying click;Belt clip:want:Holstered, like a cowboy/Hinge charm hole:hype:Dangling beads sold separately;Backlit keypad:disp:Dial in a cave/Headphone jack:audio:Enjoy it while it lasts;Accelerometer:want:Turn it sideways, and it knows/Fingerprint button:price:It only likes your thumb;Fast-charge brick:batt:Ten minutes for half a day/Telephoto periscope:cam:Zooms into next door's soup;Magnet ring:hype:Things stick to it. People love that/Eye tracking:chip:Scrolls when you look bored;Self-healing back:shell:Scratches gone by breakfast/Pocket projector:disp:Any wall is a screen now;Thought dialer:want:Think of mom, call mom/Second soul slot:price:For work and for weekends;Purr mode:hype:Vibrates when it is happy`,
 pc: `Turbo button:chip:Nobody knows what it does;Key lock:shell:Keeps out little brothers/Side window:hype:Look at my wires;Front USB ports:want:No more crawling under desks/Dual video cards:gpu:Twice the fun, four times the heat;Fan controller:cool:A knob for every noise/RGB strips:hype:Rainbow makes it faster;Modular cables:cheap:Only plug in what you need/Glass side panel:price:Fingerprints included;Water loop:cool:A fish tank with a purpose/Self-building case:cheap:It holds its own screwdriver;AI overclock:chip:It negotiates with physics/Time-share core:chip:Borrows cycles from Tuesday;Cold fusion supply:batt:Also warms the room/Pocket universe drive:store:Files live in their own galaxy;Oracle prompt:price:Answers before you type`,
 console: `Second gamepad:want:Now your sister can play;Reset switch:shell:For when you are losing/Memory card slot:store:Eight whole save files;Karaoke mic:hype:The neighbors know your songs/Wireless pads:want:The cord cannot trip the dog;Motion bar:hype:Hold on to the strap/Share button:hype:Clip it, post it, regret it;Quiet mode:cool:Midnight gaming, unnoticed/Haptic triggers:price:Feel every puddle;Quick resume:chip:Back in before the kettle boils/Cloud saves everywhere:want:Continue on the fridge;Room mapping:gpu:Your sofa is now a castle/Smell cartridge:price:Swamp level not recommended;Hologram pads:disp:Buttons made of light/Dream mode:want:Play it in your sleep;Real loot:hype:The sword arrives by post`,
 laptop: `Trackball:chip:Clean the fluff out weekly;Carry handle:shell:Counts as exercise/Built-in modem:want:It sings before it connects;Color lids:hype:Match it to your sneakers/Webcam:want:Everybody can see your ceiling;Card reader:store:Eats every card you own/Backlit keys:price:Type in the dark like a spy;Fanless body:cool:Silence, at last/Touch bar:hype:Loved by some, fought by others;Facial login:price:It knows you, even before coffee/Second screen:disp:Twice the tabs;Solar lid:batt:Work in the park, forever/Air keyboard:hype:Types on nothing at all;Zero-gravity hinge:shell:It opens itself politely/Finishes your sentence:chip:Usually better than you would;Weightless mode:want:Tie it down outdoors`,
 handheld: `Link cable:want:Trade monsters under the desk;Worm light:disp:Plays under the blanket/Stylus slot:want:Lose it, find it, lose it again;Clip-on camera:hype:Forty pixels of pure joy/Analog nub:chip:Your thumb finally approves;Wi-Fi battles:want:Lose to strangers, anywhere/TV dock:price:From the bus to the big screen;Detachable grips:hype:Hand one to a friend/Hall sticks:shell:They never drift. Ever;Fold-out stand:cheap:Tiny leg, big comfort/Pop-up monsters:gpu:They stand on your palm;Air buttons:price:Press the space above it/Lucid link:hype:Pass the level asleep;Friend from another world:want:They are very good at racing`,
 camera: `Red-eye remover:cam:Grandma looks human again;Printer cable:want:Photos by bus, now by wire/Face finder:chip:Finds faces, and one toaster;Travel zoom:price:Closer to the elephant/Hot shoe flash:hype:Pop goes the party;Silent shutter:want:Good for weddings and owls/Gimbal stabilizer:cam:Film while running from bees;Voice trigger:want:Say cheese, it obeys/Refocus later:chip:Blurry now, perfect at home;Depth painter:gpu:Photos you can walk around/Memory import:price:Snaps what you remember;Yesterday lens:hype:Take the shot you missed`,
 music: `Bass boost:audio:Feel it in your fillings;Skip guard:shell:Jog without the hiccups/Shuffle:want:Fate picks the song;Shared earphone jack:hype:One song, two people/Lyrics view:disp:You have been singing it wrong;Armband:want:Runs faster than you do/Tube amp:audio:Warm, glowing and slightly silly;Balanced output:price:You will say you can hear it/Mood tuning:chip:Plays the song you needed;Aura lights:hype:The air dances too`,
 tablet: `Magnetic cover:hype:Snap. Wake. Snap. Sleep;Kids mode:want:Survives jam/Pencil:price:Draw, note, lose, repeat;Split view:chip:Work on one side, cats on the other/Keyboard case:want:It says it is a computer now;Quad speakers:audio:Films in bed, solved/Roll-up edge:shell:Fits in a coat sleeve;Page-turn feel:disp:Smells faintly of books/Table mode:hype:Board games rise out of it;Invisible frame:price:Just the picture, floating/Doorway mode:want:Lean in and you are there;Endless canvas:gpu:Nobody has found the corner`,
 watch: `Heart sensor:want:Knows about your crush;Swap bands:price:One for each outfit/Fall alert:want:Calls for help, and for grandma;Sapphire glass:shell:Laughs at doorframes/Skin battery:batt:Runs on your warmth;Tap to pay:hype:Wave at the coffee, get coffee/Wrist hologram:disp:A tiny you, waving;Lie buzzer:hype:Bad at parties/Borrowed minutes:price:Adds five when you are late;Second heartbeat:want:It keeps yours company`,
 earbuds: `Charging case:batt:The click is half the fun;Soft tips:want:Three sizes, one lost/Spatial sound:audio:The drummer is behind you;Find my bud:want:Check the washing machine/Live translate:chip:Understand every taxi driver;Bone mic:audio:Clear in a hurricane/Thought skip:hype:Next song, no hands;Silence bubble:price:Total quiet, two meters wide/Lullaby seeds:want:They grow on you;Old voices:price:Hear a room as it once was`,
 headset: `Hand controllers:want:Mind the lamp;Wider straps:shell:No more helmet hair/Clear lenses:price:Look like yourself, almost;Desk projector:disp:Six monitors, no desk/Shared rooms:hype:Sit beside someone far away;Eye chill:cool:Marathons without the sweat/Whole-mind mode:gpu:You forget you are wearing it;Exit door:want:Always there. Very important`,
 drone: `Follow me:want:Like a loyal, noisy duck;Folding arms:shell:Fits next to your lunch/Parcel hook:price:Delivers a sandwich, mostly;Swarm link:hype:Twelve at once spell your name/Silent ion fans:cool:Birds do not notice;Perch claws:batt:Naps on lampposts/Weather friend:want:It asks clouds to move;Wisp trail:hype:Leaves a ribbon of light`,
 tv: `Rabbit ears:want:Add foil for the good channels;Wood panel:price:It is furniture, really/Flat front tube:disp:Still weighs as much as a cow;Remote finder:want:It is in the sofa/Wall mount:want:Hire someone tall;Game mode:gpu:It was the lag. Honest/Bias light:hype:The wall glows along;App home:chip:Eleven ways to pick nothing/Art mode:price:Gallery by day, football by night;Soundbar:audio:Hear what they are mumbling/See-through panel:hype:Watch the TV and the garden;Glare eater:disp:Noon is no problem/Step-in films:gpu:Please do not feed the actors;Scene scent:price:The bakery episode is dangerous/Two-way glass:hype:Sometimes they wave back;Any-place channel:want:Tonight: a beach on Mars`,
 speaker: `Bass port:audio:Moves the curtains;Party link:hype:Fifty of them, one song/Voice helper:chip:Sets timers. Mostly timers;Bath-proof shell:shell:Sings with you in the shower/Room tuning:audio:It listens to your bookshelf;Plant-based cone:cheap:Grown, not made/Visible sound:hype:Colors for every note;Beam-only mode:price:Only you can hear it/Many voices:want:Harmonizes with your humming;Song of the house:price:The walls know the words`};
const EXTRAS = [], EXTRA = {}, EXE = {hype: ['Launches get 20% more hype', 'hype'], price: ['Sells for 6% more', 'price'], cheap: ['Costs 8% less to make', 'cost'], want: ['10% more buyers', 'demand']};
Object.keys(EX_TXT).forEach(k => EX_TXT[k].split('/').forEach((l, i) => l.split(';').forEach((t, j) => { const [n, f, d] = t.trim().split(':'), e = DEV[k].a + i, x = {id: 'x' + k + e + j, k, e, n, f, d}; EXTRAS.push(x); EXTRA[x.id] = x; })));
const exWord = x => EXE[x.f] ? EXE[x.f][0] : 'Better ' + {chip: 'speed', gpu: 'graphics', ram: 'memory', store: 'storage', disp: 'screen', batt: 'battery', cam: 'camera', cool: 'cooling', audio: 'sound', shell: 'build'}[x.f];
// Know-how: one node that finds more buyers and one that makes the parts cheaper, every era
const KNOW = [0, ['street demo', 'bulk order'], ['mall stand', 'spare parts deal'], ['fan forum', 'shared tooling'], ['unboxing club', 'robot jig'], ['creator kit', 'recycled metals'], ['dream advert', 'printed parts'], ['orbit tour', 'atom sorting'], ['legend', 'wishful supplier']];
const KNOWT = ['Let people hold one, and they start doing the selling.', 'Order more at once and the supplier gets friendly.'];

// ---- the garage years
const TOOLS = [{n: 'Bare hands', c: 0, p: 6.5}, {n: 'Screwdriver set', c: 90, p: 11}, {n: 'Soldering iron', c: 320, p: 18}, {n: 'Magnifier lamp', c: 1100, p: 30}, {n: 'Electric screwdriver', c: 4200, p: 52}, {n: 'Assembly jig', c: 16000, p: 95}];
// ---- accessories sold to people who already own your devices. v = income weight
const ACCS = [{k: 'case', n: 'Cases', d: 'Snap-on covers in loud colors', e: 1, c: 60, v: 1}, {k: 'chg', n: 'Spare chargers', d: 'Everyone loses theirs', e: 1, c: 140, v: 1.6}, {k: 'stk', n: 'Sticker packs', d: 'Your logo, on everything', e: 2, c: 90, v: 2}, {k: 'car', n: 'Car holders', d: 'Sticks to the dash, usually', e: 2, c: 200, v: 3}, {k: 'film', n: 'Screen film', d: 'One bubble in every pack', e: 3, c: 130, v: 4}, {k: 'dock', n: 'Docks', d: 'A little throne for your device', e: 4, c: 200, v: 6}, {k: 'strap', n: 'Designer straps', d: 'Fashion people got involved', e: 5, c: 220, v: 8}, {k: 'pet', n: 'Desk robots', d: 'Holds your phone and judges you', e: 6, c: 260, v: 11}, {k: 'charm', n: 'Gravity charms', d: 'They orbit your device', e: 7, c: 300, v: 15}, {k: 'soul', n: 'Spirit covers', d: 'They choose you', e: 8, c: 360, v: 20}];

// ---- two more makers for every kind of part. They come last so that saved part ids keep their meaning.
const BRUTUS = MAKERS.length, LUXOR = BRUTUS + 1; MAKERS.push({n: 'Brutus', p: 8.2, c: .035, d: 4.5, r: 1.1, rare: 0, s: 'Strong for very little money'}, {n: 'Luxor', p: 11.8, c: .125, d: 6, r: 1.6, rare: 2, s: 'The best there is, and priced like it'});
const PICKV = k => [LUXOR, SPECV[k], 2, 3, BRUTUS, 1, 0]; // every maker a device can use
const DEEP = [['Brutus core line', 'Twice the metal and half the marketing.'], ['Brutus memory crate', 'They ship it by weight.'], ['Brutus panel plant', 'The box says glass on all six sides.'], ['Brutus heavy pack', 'Dropped from a truck, then put back on the truck.'], ['Brutus wind tunnel', 'Loud people making quiet things.'], ['Brutus loud and clear', 'Tested by shouting at it.'],
  ['Luxor atelier core', 'Signed by the person who polished it.'], ['Luxor velvet memory', 'It forgets nothing and tells nobody.'], ['Luxor gallery panel', 'Colors you will feel underdressed for.'], ['Luxor evening cell', 'Arrives in a drawer with a ribbon.'], ['Luxor silent engine', 'You will only know it is on by the bill.'], ['Luxor front row', 'The best seat in the house, but tiny.']];

// ---- Tech: hinges, frames, charging and so on. Every slot has one choice per era and a device wears one from each slot.
// key|name|what it improves|first era|one name per era|line
const TECH_TXT = {
 phone: `hinge|Hinge|shell|1|Steel pin hinge/Spring hinge/Slide rail/Geared hinge/Teardrop hinge/Zero-gap hinge/Liquid hinge/Living joint|Opens and shuts a hundred thousand times before it complains
net|Network|audio|1|Mobile radio/Text and data/3G radio/4G radio/5G radio/Satellite link/Quantum link/Thought link|More bars in more places
chg|Charging|batt|2|Mini plug/Micro plug/Fast charging/Wireless charging/Magnetic snap charging/Whole-room charging/Charges from nothing|Less time tied to the wall
frame|Frame|shell|2|Painted metal frame/Polished steel frame/Aluminum unibody/Titanium frame/Ceramic frame/Carbon lattice frame/Star metal frame|Changes the metal around the edge, and you can see it
lock|Unlock|chip|3|Slide to unlock/Fingerprint home key/Face unlock/Under-glass fingerprint/Palm reader/It simply knows you|Opens for you and for nobody else
seal|Water seal|shell|3|Splash seal/Rain-proof seal/Pool-proof seal/Deep-sea seal/Outer-space seal/Time-proof seal|Survives the sink, and the story you tell about the sink
lens|Lens tech|cam|3|Autofocus/Image stabilizer/Folded zoom/Liquid lens/Flat meta lens/Lens that remembers|Sharper photos of the same lunch
glass|Front glass|disp|3|Tempered glass/Curved glass/Shatter-resist glass/Self-healing glass/Diamond glass/Glass that listens|Takes keys in the pocket without a scratch`,
 pc: `psu|Power design|batt|1|Humming box/Quiet power/Modular power/Gold-rated power/Titanium-rated power/Solid-state power/Fusion feed/Endless feed|Clean power, fewer sparks
fan|Fans|cool|1|Rattle fan/Ball-bearing fan/Clear glow fan/Silent fan/Magnet fan/Bladeless fan/Cold wind/Still air|Moves the heat somewhere else
bus|Board slots|ram|1|ISA slots/AGP slot/PCI Express/Twin-channel board/Fifth-gen lanes/Light lanes/Qubit lanes/Board that grows|Lets the parts talk faster
tower|Case design|shell|1|Steel tower/Tool-free tower/Airflow tower/Quiet tower/Fish tank case/Open frame/Folding case/Case from elsewhere|Room for hands, cables and pride`,
 laptop: `hinge|Hinge|shell|1|Friction hinge/Click hinge/Flat-fold hinge/One-finger hinge/Flip-around hinge/Roll-out hinge/Floating hinge/No hinge at all|Stays exactly where you leave it
keys|Keyboard|chip|1|Clacky keys/Soft keys/Island keys/Low-travel keys/Magnetic keys/Shape-shift keys/Keys of light/Thinking keys|Type faster than you think
pad|Touchpad|disp|1|Tiny joystick/Two-button pad/Multi-touch pad/Clickpad/Haptic pad/Whole-deck pad/Air pad/Wish pad|The mouse stays home
chg|Charging|batt|2|Lighter power brick/Snap-on plug/One-cable charging/Pocket charger/Desk charging/Whole-room charging/Charges from nothing|One less brick in the bag`,
 console: `pad|Gamepad|chip|1|Two-button pad/Twin-stick pad/Wireless pad/Motion pad/Haptic pad/Mood pad/Air pad/Dream pad|Where the thumbs live
media|Game format|store|1|Cartridge slot/Disc laser/Blue laser/Download shop/Instant streaming/Crystal cards/Shared worlds/Games that write themselves|How the game gets in
out|Picture out|gpu|1|Antenna plug/Three-color cable/HD plug/4K output/8K output/Wall projector/Room projector/Straight to the mind|How the picture gets out`,
 handheld: `stick|Controls|chip|2|Cross pad/Analog nub/Twin sticks/Hall sticks/Haptic grips/Air buttons/Thumb wishes|No more drifting to the left
slot|Game slot|store|2|Tiny cartridge/Mini disc/Flash card/Download shop/Crystal chip/Shared library/Endless game|Carry them all
link|Link play|audio|2|Link cable/Wireless link/Online play/Voice party/Shared screen/Ghost friends/Many-world play|Lose to people further away`,
 camera: `lens|Lens mount|cam|2|Fixed lens/Pancake lens/Swap mount/Bright prime/Liquid lens/Flat meta lens|Let more light in
shut|Shutter|chip|2|Click shutter/Burst shutter/Silent shutter/Global shutter/Pre-shot shutter/Shutter outside time|Never miss the blink
grip|Grip|shell|2|Rubber strip/Hand strap/Deep grip/Weather grip/Self-steady grip/Weightless grip|Holds on when you do not`,
 music: `dac|Sound chip|audio|2|Simple converter/Clean converter/Twin converter/Studio converter/Tube-warm converter|Hear the singer breathe
ctl|Controls|chip|2|Big buttons/Click wheel/Touch strip/Milled dial/Hum to play|Find the song without looking
plug|Headphone out|batt|2|Mini jack/Remote jack/Gold jack/Balanced jack/No plug needed|Less hiss, more hours`,
 tablet: `pen|Pen input|disp|3|Rubber stylus/Pressure pen/Tilt pen/No-lag pen/Air pen/Drawn by thought|For drawing, or signing things you did not read
case|Cover|shell|3|Folding cover/Keyboard cover/Hover stand/Paper-thin cover/Glass shell/Frameless field|Stands up for itself
chg|Charging|batt|3|Slow plug/Fast charging/Magnetic stand/Desk charging/Whole-room charging/Charges from nothing|Ready when the kids are not`,
 watch: `band|Band|shell|4|Rubber band/Steel link band/Skin-grip band/Woven light band/Grown band|On all day, off in one click
sense|Sensors|chip|4|Pulse sensor/Heart tracing/Sugar sensor/Mood sensor/Future sensor|Knows before you do
dial|Dial glass|disp|4|Hard glass/Sapphire dial/Bendy glass/Hologram dial/Living dial|Doorframes never win`,
 earbuds: `drv|Driver|audio|4|Single driver/Twin driver/Planar driver/Bone driver/Song seed|A bigger band in a smaller room
box|Charging case|batt|4|Click case/Wireless case/Sun case/Pocketless case/Nest|Three more days in your pocket
mic|Microphones|chip|4|Two mics/Wind-proof mics/Beam mics/Thought mic/Inner voice|People finally hear you`,
 headset: `opt|Optics|disp|5|Fresnel lens/Pancake optics/Light field optics/No optics at all|No more screen-door look
track|Tracking|chip|5|Inside-out cameras/Eye tracking/Whole-body tracking/Intent tracking|It knows where your hands went
strap|Fit|shell|5|Dial strap/Glasses frame/Halo float/Crown fit|Wear it all evening`,
 drone: `rot|Rotors|batt|5|Quiet rotors/Folding rotors/Ion rings/Wisps|Longer in the air, softer on the ears
gim|Gimbal|cam|5|Three-axis gimbal/Horizon lock/Field gimbal/Perfect stillness|Smooth as a paid cinema
nav|Avoidance|shell|5|Four-way sensors/All-round sensors/Tree memory/Polite physics|Trees move, or it does`,
 tv: `tune|Tuner|chip|1|Dial tuner/Remote tuner/HD tuner/Smart tuner/Cloud tuner/Room-aware tuner/Any-time tuner/Any-place tuner|Something good is always on
back|Backlight|disp|1|Phosphor glow/Trinity mask/Edge light/Local dimming/Self-lit pixels/Clear pixels/Light field/Open portal|Blacker blacks, brighter brights
stand|Stand|shell|1|Wooden feet/Swivel base/Glass foot/Slim mount/Art frame/Hidden mount/Floating mount/Nothing holds it|Hangs where the painting used to`,
 speaker: `cone|Cone|audio|4|Paper cone/Metal cone/Woven cone/Plasma cone/Breath cone|Feel it in the floor
room|Room sense|chip|4|Tap to pair/Far mics/Room mapping/Follow-me sound/Mood match|Fills the corners too
base|Base|shell|4|Rubber foot/Carry strap/Spill-proof base/Crystal base/Rooted base|Stays put when the bass drops`};
const TECHS = {}; Object.keys(TECH_TXT).forEach(k => { TECHS[k] = TECH_TXT[k].split('\n').map(l => { const [s, n, f, a, t, d] = l.trim().split('|'), S1 = {s, n, f, d, it: []}; t.split('/').forEach((nm, i) => { const e = +a + i, x = {id: 't' + k + e + s, k, e, n: nm, f, d, sl: s}; S1.it.push(x); EXTRAS.push(x); EXTRA[x.id] = x; }); return S1; }); });
const HINGED = ['phone1', 'phone1d', 'phone2', 'phone2b', 'phone2d', 'phone3b', 'phone3c', 'phone4b', 'phone4d', 'phone5', 'phone5b', 'phone6', 'phone6b', 'phone8d']; // phones with something that folds, slides or turns
const techOf = (k, e, id) => TECHS[k].filter(s => s.it[0].e <= e && !(k === 'phone' && s.s === 'hinge' && id && !HINGED.includes(id)));
const techFresh = (x, e) => Math.max(0, 1 - .4 * (e - x.e));
