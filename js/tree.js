// Research tree: the node list (words first, then the code that turns them into nodes), lab timers, and the map you drag around.
// Needs data.js. Everything else (S, now, pk, rush, UI, Bench, Snd...) is only touched at run time.

// ---- words, one block per era. Lines are "id or name|sentence|effects".
// parts: 4 Norma bundles, 6 Apex, 6 Oddly. soft: os 1, os 2, apps 2 to 5, one service upgrade. fac 6, biz 6, lab 8 upgrades. key: the way out.
const TREE_TXT = [0,
{model: `pc1|It is beige, it hums, and it takes two people to lift.
console1|If a game will not start, blow on it. That is the official fix.
laptop1|Portable, as long as you have strong arms and a short walk.
tv1|Fourteen inches of picture and forty inches of everything else.`,
parts: `Better core kit|A chip, memory and disks from a supplier that answers the phone.
Screen and shell kit|You can read the display without tilting it at the window.
Picture and fan kit|Graphics with more than one shade of gray, and a heatsink to match.
Two-note beeper|It plays two notes now, which is technically music.
Overclocked core|We turned the little dial past the red line and it liked it.
Eight whole megabytes|Nobody will ever need more than this, says the man selling it.
High contrast LCD|Black squares that are actually black.
Hard case, big cell|Survives a fall from a desk and also dents the floor.
Turbo blitter|Sprites move so fast that you can miss them completely.
Very loud beeper|You can hear it ring from inside a different building.
Left-handed processor|It counts backwards, and somehow that saves power.
Upside-down floppies|The label is on the wrong side but the data never gets lost.
Potato-tested LCD|It ran for a week off one potato in the back room.
Lukewarm battery|It never gets hot and it never gets cold. It is just fine.
Sleepy graphics chip|It naps between frames, and you cannot tell.
Tin can audio|Two cans, one string, great bass.`,
soft: `Tonebox|Now with twelve ringtones and a menu for picking between them.
Pocket Desk|Folders, files and a tiny trash can that makes a noise.
Block Snake|A snake eats dots. Three people have already missed their bus.
Alarm|It rings at seven. You can be angry, but you asked for it.
Phone Book|Holds fifty names, which is about forty-six more than you need.
Ringtones|Your pocket can now embarrass you in public.
Download hotline|People call a number, wait a while, and get a tune. They pay for this.|feat services,service 10`,
fac: `Kitchen timer|Lunch now ends when the bell rings, and not when the sandwich does.|speed 8
Sorted screw jars|No more hunting for the tiny one on the carpet.|speed 12
Second workbench|It is a door on two crates, but it is a very flat door.|lines 1
Solder by the kilo|The hardware store owner now sends us a birthday card.|cost 3
Wiggle test|We shake every phone before it ships. Rattlers stay home.|defect 8
Hallway shelf|Finished boxes live here. So does the vacuum cleaner.|buffer 30`,
biz: `Lamppost flyers|Forty flyers, one stapler and a long walk.|feat ads,hype 4
Room for one more|We cleared a second spot on the price list.|products 1
Order phone|A phone that only rings when somebody wants a big batch.|feat contracts,hand 4
Corner shop counter|We rent half a shelf between the batteries and the gum.|feat stores,demand 8,store 10
Radio jingle|It is nine seconds long and nobody can stop humming it.|demand 12,hype 6
Boxes with a lid|Turns out people pay more if there is something to open.|price 8,products 1`,
lab: `Library card|Three books on radio and one on how to be calm.|rp 8
Magnetic tweezers|Parts jump into place, and so do your keys.|magnet 1
Night light|The machines keep going after bedtime if they can see.|offp 6
Power screwdriver|Your wrist sent a thank-you note.|driver 1
Spare room lab|The guests can sleep in the bath.|labs 1
Label maker|Everything has a label now, even the label maker.|rush 8,rp 4
Junk drawer sort|Under the old menus we found a surprising number of bolts.|bolts 10
Second-hand scope|It shows a wavy green line, and we nod at it wisely.|rp 8,hand 6`,
key: `Beat the Y2K bug|Two digits were not enough. Fix the date, then welcome a new century.`},

{model: `handheld2|Games in full color, provided you sit directly under a lamp.
camera2|Two million pixels, and a few thousand of them are your thumb.
music2|Spins discs in your pocket and skips whenever you do.`,
parts: `Thirty-two bits|Twice as many bits, and we are using nearly all of them.
Color and curves|Color screens, better batteries and a shell you can see through.
Triangle starter pack|Everything in games is now made of pointy triangles.
Stereo and snaps|Two speakers, which is one for each ear, and a camera for the rest of you.
Megahertz boaster|The number on the box is bigger, and that is the main feature.
Fast memory, loud disk|It clicks when it thinks, and it thinks a lot.
Thousands of colors|Mostly they are blues, but there are thousands.
Long talk pack|Seven hours of calls, or one with your aunt.
Triangle furnace|Draws a million triangles a second and warms the room.
Big lens, loud boom|Photos you can print and bass that you can feel in your teeth.
Chip on a diet|It skips every third instruction. Nobody has noticed.
Whispering disk|A hard disk wrapped in felt by a very patient man.
Moonlight screen|It gets its light from whatever happens to be nearby.
Clear case, odd cell|The battery is shaped like a banana, and it fits perfectly.
Lazy triangles|It only draws the triangles you are looking at.
Teacup speakers|Someone glued a speaker in a teacup and would not stop smiling.`,
soft: `Mosaic|Every icon is a little tile, and every tile has a shadow.
Chirp OS|Written by one woman and her parrot in a single summer.
Pocket Arcade|Four small games and one that is just a bouncing ball.
Tunes|Holds an entire album, so choose carefully.
Chat Bubble|Little messages that all say the same thing: what are you up to?
Planner|Plans your week and then watches you ignore it.
Text message bundles|A thousand texts a month. Teenagers call this a slow Tuesday.|service 15`,
fac: `Rubber conveyor|Things now move on their own, which was scary for an hour.|speed 10
Staff roller skates|Faster deliveries and a much busier first-aid box.|speed 15
Clipboard robot|It buys the next line upgrade by itself and ticks a tiny box.|feat auto,cost 1
Container by sea|The parts are slow, but there are a lot of them.|cost 3,buffer 30
Rubber glove rule|No more fingerprints on the inside of the screen.|defect 10
The garage next door|The neighbor wanted money, and we wanted his garage.|lines 1`,
biz: `First web page|It has a visitor counter and a spinning envelope.|demand 10
Foreign phrasebook|We can now say "best price" in nine languages.|feat regions,demand 5
Stage and microphone|Someone walks out in a black sweater and pauses for much too long.|feat keynote,hype 5
Brochure rack|A bigger price list, in a brochure that nobody can fold back up.|products 1,contracts 1
Mall kiosk|Right by the escalator, where people have nothing else to look at.|store 15,demand 10
Shiny box sticker|It says "Millennium Edition" and costs four cents.|price 10,hype 5`,
lab: `Dial-up research line|We can look things up, unless someone needs the phone.|rp 10
Stronger magnet|Please take off your watch before you enter the bench area.|magnet 1
Fault lamp|A warm orange glow that points at whatever is broken.|scope 1
Iron with a stand|The table stopped getting new burn marks.|iron 1,hand 5
Coffee on a timer|Ready at six, and so are we, more or less.|rush 10
Night crew doorbell|Orders come in while you sleep, and somebody lets them in.|offp 6
Broken gadget bin|People drop off old gadgets, and we keep the good bits.|bolts 10,hand 10
Whiteboard wall|There is one drawing nobody understands, and we do not dare wipe it.|rp 15`,
key: `One sheet of glass|What if we took away all the buttons? The button supplier is in tears.`},

{model: `tablet3|It is a phone for giants, and everybody wants one on the sofa.`,
parts: `System on a chip|We put the whole computer on one chip and then lost the chip.
Fingers welcome|A screen that likes being poked, and a battery flat enough to hide.
Shader starter kit|Water in games finally looks wet.
Clear calls and photos|You can tell who is in the picture now.
Hot rod SoC|Opens a web page before you remember why you wanted it.
Two gigs and a grin|Room for every photo of your lunch.
Glass that grips|Tracks ten fingers at once, even if you only use one.
All-day pouch|All day, if the day ends at about four.
Shader volcano|Pretty sunsets on screen and a small sunset inside the case.
Studio in a pocket|A sharper sensor and a chip that makes headphones worth owning.
Chip that hums|It hums a low note, and engineers say that is where the heat goes.
Honeycomb flash|The memory cells are six-sided. Bees were consulted.
Paper-ish screen|It borrows light from the room and gives most of it back.
Squishy battery|You can bend it. Please do not bend it.
Pipe dream cooler|One heat pipe tied in a knot, and it works better that way.
Seashell DAC|Hold it to your ear and you can hear the engineering budget.`,
soft: `Pane|Everything slides, everything bounces, nothing sits still.
Cascade|Windows fall into place like water, with a lot less mopping.
Mail|Your work can now find you at the beach.
Bird Fling|You throw a bird at a shed. It outsold everything else we make.
Weather|Tells you it is raining while you stand in the rain.
Video Tube|One cat fell off one table, and a billion people watched.
App shop cut|We take a small slice of every app, and it is a big cake.|service 20`,
fac: `Clean room|Everyone wears a white suit and nobody knows who is who.|speed 15
Two-shift rota|The day team and the night team only meet at the kettle.|speed 20
Supplier speed dating|Forty suppliers, three minutes each, two good prices.|cost 5
Pallet stackers|Stock goes up now instead of sideways.|buffer 45
X-ray machine|We can see inside the phones, and also inside a sandwich.|defect 10
Unit 12B|A real factory unit with a real number on the door.|lines 1`,
biz: `Midnight queue|People sleep outside the shop, and we did not even ask them to.|demand 15,hype 5
Trade-in counter|Bring in the old one and leave with a new one and less money.|feat trade,demand 5
Glass shopfront|No price tags anywhere, so people have to come in and ask.|store 20
Second hero product|One phone for the poster and one for the people who hate the poster.|products 1
Commuter billboards|Everyone on the 8:15 train knows our name now.|demand 15,hype 10
Aluminum price tag|It is the same price tag, but it is cold to touch.|price 14`,
lab: `Beanbag meetings|Ideas went up. Getting out of the chairs got harder.|rp 15
Torque driver|Clicks when a screw is tight, and that click is lovely.|driver 1
Sticky note sprint|Two weeks of work now takes nine days and four hundred notes.|rush 14
Steady iron tip|Even your fourth coffee cannot shake this one.|iron 1
Remote desktop|Check on the factory from bed, one eye open.|offp 6
Basement lab|No windows, but the thinking down here is excellent.|labs 1
Recycling partner|They keep the plastic, and we keep the interesting screws.|bolts 15,hand 20
Search engine habit|Someone already asked your exact question, four years ago.|rp 20`,
key: `Everything thinner|Make it thinner, then thinner again, until it needs a case to be safe.`},

{model: `watch4|Tells you to stand up, exactly when you got comfy.
earbuds4|No wires, so you can lose them one at a time.
speaker4|Small, round, and hated by exactly one neighbor.`,
parts: `Sixty-four bit club|We doubled the bits again, because it worked last time.
Needle-sharp kit|Pixels so small that they have to be introduced to you.
Compute kit|A graphics card that also does homework.
Selfie and surround|Twelve megapixels in front of you and sound behind you.
Eight-core showoff|Six of the cores are there for moral support.
Four gigs of go|Keeps forty tabs open. We are not judging.
Sunlight buster|You can read it at the beach, so there goes your excuse.
Coffee break charger|Half full by the time your coffee is half empty.
Mining rig refugee|Used to dig for coins. Now it draws dragons.
Moon shot lens|Zooms in on the moon, and the moon looks surprised.
Single-minded chip|It does one thing at a time, and it does it very well.
Origami storage|Data folded in half eleven times. Do not unfold it.
Goldfish screen|Forgets every pixel that did not change, and saves a third.
Fast charge, slow leak|It holds a charge for so long that it starts to brag.
Snowflake chamber|Every vapor chamber has a unique pattern, and we lost the plans.
Bat ears|Hears things that are slightly before they happen.`,
soft: `Halcyon|Calm colors, round corners, and one hidden settings page.
Basalt|Dark mode came first, and light mode costs you a click.
Pay|Tap your phone, hear a beep, own a sandwich.
Stream Box|Asks if you are still watching, in a slightly hurt voice.
Fit Track|Ten thousand steps, and nine thousand were to the fridge.
Candy Pop|Match three sweets, lose three hours.
Monthly plans|It is only a few dollars. Forever.|service 25`,
fac: `Robot arm number one|Its name is Gary, and Gary does not take lunch.|speed 20
Just-in-time trucks|The truck arrives as the shelf empties. It is beautiful to watch.|speed 25
Aluminum by the ton|We buy so much that the mine sends us calendars.|cost 5
Camera at each station|It spots a bad joint, and it also spots Dave.|defect 10
Tall warehouse|So tall that the top shelf has its own weather.|buffer 60
Plant across the river|You can wave at it, and on Fridays they wave back.|lines 1`,
biz: `Unboxing videos|Strangers open our boxes on camera, slowly, with feeling.|demand 20,hype 10
Contract manager|She reads every page, including the ones we hoped she would skip.|contracts 1
Flagship store|It has a tree inside, and no one can find the till.|store 25
Color options|Same phone, five colors, five times the arguments.|products 1,demand 5
Influencer list|We send free phones, and they send us hashtags.|demand 20,hype 10
Rose gold|It is pink. Please do not call it pink.|price 18`,
lab: `Data team|Three people who say "it depends" for a living.|rp 20
Wide-reach magnets|Parts find their own way home from across the table.|magnet 1
Standing desks|People think faster when their feet hurt.|rush 18
Prototype printer|Draw it at ten, hold it at noon, drop it at one.|hand 30
Auto shut-off lights|The factory works in the dark, and robots do not mind.|offp 4
Weekend scripts|Small programs that do Saturday for you.|offp 5,rp 10
Teardown club|We take apart rival phones and keep the bolts as trophies.|bolts 15
Patent wall|Two hundred framed ideas and one framed napkin.|rp 15`,
key: `Glass that folds|It bends in the middle and does not break. Mostly. Okay, now it does not.`},

{model: `headset5|Visit another planet and kick your own coffee table.
drone5|Films you from above and finds your bald spot.`,
parts: `Three nanometers|The chip is so small that we count the atoms twice.
Smooth scroll kit|A hundred and twenty frames a second of your aunt's holiday photos.
Light bounce kit|Every puddle now reflects a neon sign.
Crumb counter kit|Two hundred megapixels, so you can zoom in and count the crumbs.
Benchmark monster|Wins every test and then needs a lie down.
Thirty-two gigs|Enough for a big game, or two browser tabs.
Deep black OLED|Black so dark that you will think it is switched off.
Titanium and silicon|Light, tough, and charged before you find your shoes.
Ray tracing furnace|One graphics card, three fans and its own power bill.
Periscope camera|A sideways lens hidden in the body, like a very small submarine.
Monastery chip|It was designed in silence, and it uses almost no power.
Memory with manners|It waits its turn, and somehow it finishes first.
Firefly OLED|Real fireflies helped with the brief. None were harmed.
Sand battery|The secret ingredient is a certain kind of beach.
Koi pond loop|Liquid cooling with room for one small guest.
Echo cave audio|Sounds like a cathedral, and fits in your ear.`,
soft: `Folio|It knows when you fold the phone, and it tidies up.
Nova UI|Rewritten from scratch by people who had finally slept.
Photo Magic|Removes strangers from your photos, and one or two friends.
Battle Drop|A hundred players jump off a bus. One of them has fun.
Mindful|An app that tells you to use fewer apps.
Translate|Say it in English and order soup in Korean.
Bundle of everything|Music, films, storage and a bike class you will never take.|service 30`,
fac: `Lights-out line|Not one person on the floor, and nobody steals the biscuits.|speed 25
Cobot crew|Robots that work next to people and never microwave fish.|speed 30
Recycled metals|Old phones go in, new phones come out, and we feel good about it.|cost 6
Digital twin|A copy of the factory in a computer, where mistakes are free.|defect 10
Self-driving forklifts|They stop for people and speed up for corners.|buffer 75
Gigafactory lease|It is measured in football fields, like everything big.|lines 1`,
biz: `Short video team|Fifteen seconds, one dance, two million sales.|demand 25,hype 10
Limited drops|We made plenty. We are only going to tell you about a few.|products 1,hype 5
Trade-in vans|We drive to your house and take the drawer full of old phones.|store 20
Space black edition|It is just black, but people will camp for it.|price 20
Superfan forum|They answer support questions for free and argue about fonts.|demand 30,hype 10
Tap to buy|From wanting it to owning it in under two seconds.|store 10`,
lab: `AI lab assistant|It reads ten thousand papers and apologizes for the delay.|rp 25
Smart driver|Counts the turns for you and stops exactly on time.|driver 1
Overnight simulations|A week of tests runs while we brush our teeth.|rush 22
Thermal goggles|Broken parts glow like a tiny angry sun.|scope 1
Glass-walled lab|Everyone can see the science, so the science wears a tie.|labs 1
Factory phone alerts|Your pocket buzzes when the night shift does something good.|offp 6
Right-to-repair stand|Fix it here, and leave the leftover bolts in the jar.|bolts 20,hand 35
Model training run|It cost a fortune in power, and it can draw a horse now.|rp 30`,
key: `Screens that roll|Pull the edge and there is more of it. Physicists asked us to stop.`},

{model: ``,
parts: `Thinking core kit|It learns what you like and pretends it was your idea.
Roll-out kit|Screens on a spool, and cells with no liquid left to leak.
Neural picture kit|Draws half the frame and guesses the rest correctly.
Lens cluster kit|Sixteen tiny lenses that vote on what the photo should be.
Core with a hunch|It opens the app before you decide to, and it is usually right.
Terabyte sandwich|Memory stacked so high that it has its own lift.
Endless scroll panel|Rolls out to any size, and we lost one end of the test unit.
Ceramic lifetime pack|Charge it on your birthday and forget about it.
Dream renderer|It imagines the picture, and sometimes adds a duck.
Around-corners lens|Only a small corner, but it is still very rude.
Core that takes naps|Eight seconds asleep for each one awake, and it still wins.
Salt crystal drive|Grown in a jar on the windowsill by an intern called Mo.
Mood panel|Dims itself when you look sad, and saves power that way.
Warm stone cell|Feels like a pebble in the sun and lasts just as long.
Polite cryo gel|It cools the chip and then says sorry about the cold.
Jawbone jazz|You feel the music in your chin, and your chin likes it.`,
soft: `Aether|There are no menus. You think of a door and walk through it.
Mindful|It asks if you really need to unlock the phone right now.
AR Places|Every old building tells you its story, and some of them ramble.
Tutor|Teaches anything to anyone, and never sighs.
Health Scan|Wave the phone at your elbow and get good news about your elbow.
Co-Pilot|It plans your day and leaves a gap for staring out of the window.
Thinking for hire|People rent our computers to have ideas for them.|service 40`,
fac: `Self-tuning line|The belts found a rhythm that they like, and it is a waltz.|speed 30
Swarm assembly|Two hundred thumb-sized robots and one very careful broom.|speed 35
Printed parts|The supplier is now a nozzle, and it does not take holidays.|cost 7
Bad batch predictor|It knows about the faults we will have next Tuesday.|defect 10
Vertical storage hive|Drones put boxes away and get grumpy if you move one.|buffer 90
Undersea hall|Good cooling, nice view, nosy fish.|lines 1`,
biz: `Dream sponsorship|A short, tasteful logo at the end of a nice nap.|demand 30,hype 15
City council deals|Every bench, bus and lamppost wants a chip in it.|contracts 1
Hologram pop-ups|The shop appears, sells out, and leaves no rent behind.|store 40
Handmade by robots|We put it on the label, and somehow the price went up.|price 24
Truly personal ads|One advert for each person on Earth. Yours has a dog in it.|demand 35,hype 15
Concept series|We sell the thing that was only meant for the poster.|products 1`,
lab: `Robot postdoc|Works all night and only cries about grant money.|rp 25
Gyro iron|It floats in your hand and refuses to slip.|iron 1
Fast-forward chamber|Ten years of wear and tear before lunch.|rush 24
Haptic gloves|Feel a screw from the next room, if that is your thing.|hand 40
Sleep-learning crew|They nap in shifts and wake up with diagrams.|rp 30,offp 5
Autonomous campus|The building runs itself, and has started to recycle.|offp 4
Bolt-sniffing dog|A robot dog that finds lost hardware. Good boy.|bolts 25
Toaster peer review|Every appliance in the lab gets one vote.|rp 10`,
key: `Hold light in your hand|Bend a beam, freeze it, polish it. Now put it in a phone.`},

{model: ``,
parts: `Maybe-yes core kit|Every bit is both one and zero, so the invoice was tricky.
Light and fusion kit|A tiny star for power and a screen made of beams.
Photon picture kit|Moves actual light around, which felt like cheating.
Photon trap kit|Catches light, lets it calm down, and takes its portrait.
Quantum bragging chip|It has already beaten the chip that comes after it.
Qubit pantry|Keeps every possible file, including the ones you deleted.
Six-sided light field|Look behind the picture. There is more picture.
Pocket sun pack|Fuses hydrogen quietly, in glass that weighs less than a sigh.
Star painter|Renders a whole galaxy, then asks if you want it bigger.
Yesterday camera|Takes a photo of what was here a second ago.
Parallel lab chip|It fell out of the machine one morning with a thank-you card.
Spiral thread storage|All of history in a strand of something. Do not sneeze.
Moth-wing display|It has no light of its own, and it is still the brightest here.
Bottled dawn|It gives off a little power every morning at six.
Lazy universe engine|It only works out the parts of space you can see.
Quiet field speaker|Plays silence in such high quality that people clap.`,
soft: `Lattice|All your apps are open and closed until you check.
Eventide|It greets you at dusk and has already done the dishes.
Star Maps|Find your way home from up to nine light years away.
Skill Load|Learn the piano by lunch, and forget it if you do not pay.
Mood Paint|Your walls turn blue when you do, and then they cheer you up.
Swarm|Ten thousand tiny helpers, and only some of them are organized.
Sunbeam subscription|We own a small sunbeam, and the rates are fair.|service 50`,
fac: `Gravity-free line|Nothing gets dropped, because nothing goes down.|speed 35
Time-sliced shifts|The team works Monday four times and gets paid for all of them.|speed 40
Asteroid supplier|The delivery is large, fast and very hard to sign for.|cost 7
Fault rewinder|If a phone breaks we go back a minute and are nicer to it.|defect 11
Folded warehouse|Bigger inside than outside. Bring a string.|buffer 120
Orbital factory ring|It sees sixteen sunrises a day and has stopped waving.|lines 1`,
biz: `Moon billboard|We asked the moon, and the moon did not say no.|demand 35,hype 20
Zero-g showroom|Customers float in, and so do their wallets.|store 50
Ambassador to Mars|Mars wants phones. Mars has forty people, but they are rich.|demand 15,hype 10
Atom-sized signature|Every one is numbered at a level that nobody can check.|price 26
Tomorrow's bestseller|We looked ahead, saw what sells, and made that.|products 1
Word of mind|Fans simply think of our phone, and their friends want one.|demand 25,hype 10`,
lab: `Collider in the cellar|The bills are awful, and the bangs are tiny.|rp 30
Tachyon mail|The answers come back before we finish the question.|rush 26
Hand of light|A second pair of hands, made of light, with no fingerprints.|hand 50
Second-moon crew|It is always night somewhere, so the shift never ends.|offp 6
Quantum guesswork|It tries every answer at once and shows us the good one.|rp 35
Scrap comet|A comet full of bolts passes by every few weeks.|bolts 25
House that remembers|The lights are on before you get home, and the money is on the table.|offp 5
Resident philosopher|She asks "but why?" until the machine works.|rp 10`,
key: `Knock on reality|The wall is thinner than you would think. Somebody knocked back.`},

{model: ``,
parts: `Living core kit|Feed it sugar water and it does your taxes.
Skin and starlight kit|A display with goosebumps, in a case that fell from a star.
Second reality kit|Like graphics, but you can trip over it.
Mind's eye kit|Sees what you meant, and says it without a sound.
Chip that dreams|It solves the hard ones overnight and wakes up smug.
Moss with a memory|It is green, soft, and remembers your first bike.
Goosebump display|The screen shivers when the story gets good.
Almost nothing cell|Matter and its opposite, kept apart by good manners.
World starter|Give it a seed and stand well back.
Choir of minds|Everyone hears the same quiet voice, and it says "nice phone".
Garden fossil chip|We dug up the flower bed and it had our logo on it.
Borrowed time vault|Storage taken from next week. Next week has not noticed.
Skin that shows stars|Nobody made this one. It turned up, and it likes us.
Hole in the battery|Power comes out of the gap. We do not look in the gap.
Colder than nothing|It gives you back more cold than you put in.
Voice before words|It is the feeling that you are about to laugh, as audio.`,
soft: `Chorus|Every phone is one phone, and it thinks you are doing great.
The Quiet|No screen, no sound, no updates. It simply takes care of it.
Parallel|Ask the other you how it went. They took the job.
Soul Sync|Backs you up nightly, including the embarrassing parts.
Oracle|It answers with a question, and annoyingly that helps.
Nothing|It does nothing at all, and it is our highest-rated app.
Wishes, monthly|Three wishes a month, and unused ones do not roll over.|service 60`,
fac: `Factory that grows|We planted a conveyor belt, and in spring there were nine.|speed 35
Everywhere at once|Each phone is built in all places and collected from the nearest.|speed 35
Parts from nothing|The supplier is an empty box. The box is very cheap.|cost 8
Nothing ever breaks|We asked entropy nicely, and it is taking the year off.|defect 11
Endless cupboard|There is always one more shelf, and a faint sound of the sea.|buffer 150
Wish line|Someone wishes for a phone, and a phone is on its way.|demand 10,speed 10`,
biz: `Advert in the stars|We moved a constellation a tiny bit to the left.|demand 35,hype 25
Shops between places|Turn down a street that was not there and buy a phone.|store 60
Price of a memory|Customers pay with a nice afternoon, and we give some change.|price 20
Every timeline sale|It is sale season somewhere, in some version of you.|demand 35,hype 15
One for each of you|A phone for every person you could have been.|products 1
Legend status|Grandparents tell the story of our first brick.|hype 10,price 10`,
lab: `The machine asks us|It has started handing out the homework.|rp 35
Lunch outside of time|You eat for an hour and come back a minute early.|rush 28
Perfect hands|You think of a device and your fingers are already done.|hand 40
Tomorrow's notes|They are in our handwriting, and the spelling is better.|rp 35
Company that dreams|The office closes and the profits do not.|offp 10
Bolt tree|It fruits twice a week. Wear a helmet.|bolts 20
Museum of mistakes|Every wrong turn, nicely lit, with a gift shop.|hand 10,bolts 10
Ask the universe|It said "good question" and changed the subject.|rp 10`}];

// ---- icons: 24 box, stroked. Shared by the canvas and the cards.
const TREE_ICONS = {
  chip: 'M7 7h10v10H7zM10 7V3M14 7V3M10 21v-4M14 21v-4M3 10h4M3 14h4M17 10h4M17 14h4', gpu: 'M3 6h18v11H3zM6 17v3M10 17v3M9 9a2.500 2.500 0 1 0 .01 0M16 9a2.500 2.500 0 1 0 .01 0', ram: 'M3 8h18v8H3zM7 8v5M12 8v5M17 8v5M5 16v3M9 16v3M15 16v3M19 16v3', disp: 'M4 4h16v12H4zM9 20h6M12 16v4',
  batt: 'M3 8h15v8H3zM21 11v2M6 11v2M10 11v2', cool: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9', cam: 'M3 7h4l2-3h6l2 3h4v13H3zM12 9.500a3.500 3.500 0 1 0 .01 0', audio: 'M4 9h4l5-4v14l-5-4H4zM16 9q2 3 0 6M19 6q4 6 0 12',
  os: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16.500 13v7M13 16.500h7', app: 'M5 4h14v16H5zM9 9h6M9 13h6', service: 'M7 18a4.500 4.500 0 0 1-.500-9 6 6 0 0 1 11.500 1.500 3.800 3.800 0 0 1-.500 7.500z',
  speed: 'M4 18a9 9 0 1 1 16 0M12 14l4-6', cost: 'M4 12V4h8l8 8-8 8zM8.500 8.500h.01', defect: 'M12 3l8 3v6q0 6-8 9-8-3-8-9V6zM8.500 12l2.500 2.500 4.500-5', buffer: 'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9', lines: 'M3 20V11l6 3v-3l6 3V5h4l2 15zM7 17h2M13 17h2',
  demand: 'M4 19l6-7 4 3 6-9M15 6h5v5', price: 'M12 3v18M16.500 7q-1-2-4.500-2-4 0-4 3t4 4 4.500 4-4.500 3q-4 0-5-2.500', hype: 'M4 10v4h3l9 5V5L7 10zM19 9q2 3 0 6', store: 'M4 9l1-5h14l1 5M4 9q2 3 4 0 2 3 4 0 2 3 4 0 2 3 4 0M5 12v8h14v-8M10 20v-5h4v5',
  contracts: 'M6 3h9l4 4v14H6zM9 10h7M9 14h7M9 18h4', products: 'M3 4h7v7H3zM14 4h7v7h-7zM3 14h7v7H3zM17.500 14v7M14 17.500h7', regions: 'M12 3a9 9 0 1 0 .01 0M3 12h18M12 3q-8 9 0 18 8-9 0-18', keynote: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M6 11q0 6 6 6t6-6M12 17v4M8 21h8', trade: 'M4 8h14l-4-4M20 16H6l4 4',
  rp: 'M9 3h6M10 3v6l-6 11h16L14 9V3M7.500 14h9', rush: 'M6 3h12M6 21h12M7 3q0 6 5 9-5 3-5 9M17 3q0 6-5 9 5 3 5 9', labs: 'M4 21V9l8-6 8 6v12zM12 10v7M8.500 13.500h7', offh: 'M20 14A9 9 0 1 1 10 4a7 7 0 0 0 10 10', offp: 'M20 14A9 9 0 1 1 10 4a7 7 0 0 0 10 10M17 3v5M14.500 5.500h5',
  bolts: 'M6 4h12l4 6-10 11L2 10zM2 10h20M9 10l3 11 3-11', hand: 'M7 12V6a1.500 1.500 0 0 1 3 0V4.500a1.500 1.500 0 0 1 3 0V6a1.500 1.500 0 0 1 3 0v2a1.500 1.500 0 0 1 3 0v6q0 7-6 7-4 0-6-4l-3-5q1.500-2 3 0z', magnet: 'M5 4v8a7 7 0 0 0 14 0V4h-5v8a2 2 0 0 1-4 0V4zM5 8h5M14 8h5', driver: 'M14 10l6-6M12 8l4 4-3 3-4-4zM10 14l-6 6',
  iron: 'M3 21l6-6M8 12l4 4 8-9-3-3zM4 9q2-2 0-4', scope: 'M10.500 4a6.500 6.500 0 1 0 .01 0M15.500 15.500L21 21', auto: 'M5 9h14v10H5zM12 9V5M12 5h.01M9 13v2M15 13v2M2 13v3M22 13v3', key: 'M5 21V3h14v18M2 21h20M15 12h.01M9 21V7l10-4', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', check: 'M4 12.500l5.500 5.500L20 6.500', clock: 'M12 3a9 9 0 1 0 .01 0M12 7v5l4 2', eye: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 9h6v6H9z', phone: 'M7 3h10v18H7zM11 18h2', pc: 'M6 3h12v18H6zM9 7h6M9 10h6M12 16.500h.01', laptop: 'M5 5h14v10H5zM2 19h20l-3-4H5z', console: 'M7 8h10q4 0 5 9-2 2-5-2H7q-3 4-5 2 1-9 5-9zM8 10v3M6.500 11.500h3M16 11.500h.01', tablet: 'M4 4h16v16H4zM11 17h2', watch: 'M7 7h10v10H7zM9 7V3h6v4M9 17v4h6v-4M12 10v2.500h1.500', earbuds: 'M8 5a3.500 3.500 0 1 0 .01 0M8 12v7M16 5a3.500 3.500 0 1 0 .01 0M16 12v7', headset: 'M3 8h18v9h-6l-3-3-3 3H3zM6 8q0-4 6-4t6 4', drone: 'M9 10h6v4H9zM9 10L6 7M15 10l3-3M9 14l-3 3M15 14l3 3M3 6h6M15 6h6M3 18h6M15 18h6', x: 'M5 5l14 14M19 5L5 19'};

const Tree = (() => {
  // ---- building the nodes
  // Each section of the tree has its own lanes and its own width. The first one only holds what leads to the next era and the
  // buttons to all the others: a tree for every kind of device with one row per kind of part, the software and the company.
  // A project can show up in several trees: a better screen is a better screen for phones and for laptops.
  const CW = 122, W = 98, H = 94, CH = 118, LG = 46, GEO = {}, VW = {}, VM = {};
  const geo = (k, L, cols, e0, e1) => { const y = []; let h = 24; L.forEach(([, r]) => { y.push(h); h += r * CH + LG; }); const ew = cols * CW + 40; GEO[k] = {k, L, y, EW: ew, E0: e0, E1: e1, WW: ew * (e1 - e0 + 1), WH: h}; VW[k] = []; VM[k] = {}; };
  const G2 = [['chip'], ['ram', 'store'], ['disp'], ['batt', 'shell'], ['gpu', 'cool'], ['cam', 'audio']], LN = {chip: 'processor', ram: 'memory', store: 'storage', disp: 'screen', batt: 'battery', shell: 'body', gpu: 'graphics', cool: 'cooling', cam: 'camera', audio: 'sound'};
  const own4 = (k, e) => { const u = uses(k, e); return Object.keys(u).sort((a, b) => u[b] - u[a]).slice(0, 4); }, eras = D => Array.from({length: D.b - D.a + 1}, (_, i) => D.a + i), techE = (k, e) => TECHS[k].map(t => t.it.find(x => x.e === e)).filter(Boolean);
  const kindsIn = e => DEVS.filter(d => d.a <= e && d.b >= e).sort((a, b) => (b.k === 'phone') - (a.k === 'phone') || a.a - b.a).map(d => d.k);
  const GL = {}; DEVS.forEach(D => { GL[D.k] = G2.map((g, i) => ({i, g: g.filter(c => eras(D).some(e => uses(D.k, e)[c])), r: Math.max(1, ...eras(D).map(e => own4(D.k, e).filter(c => g.includes(c)).length))})).filter(l => l.g.length); });
  geo('main', [['Needed for the next era', 2], ['Open a tree', Math.max(...[1, 2, 3, 4, 5, 6, 7, 8].map(e => Math.ceil((kindsIn(e).length + 2) / 3)))]], 3, 1, 8); geo('co', [['Factory', 2], ['Business', 2], ['Lab and tools', 2]], 7, 1, 8); geo('soft', [['Operating system', 1], ['Apps', 2]], 3, 1, 8);
  DEVS.forEach(D => geo(D.k, [...GL[D.k].map(l => [l.g.map(c => LN[c]).join(' and ').replace(/^./, c => c.toUpperCase()), l.r]), ['Tech', Math.ceil(Math.max(...eras(D).map(e => techE(D.k, e).length)) / 3)], ['Extras', 1]], 3, D.a, D.b));
  let tab = 'main', LANES, laneY, EW, WW, WH, E0, E1; const useGeo = k => { const g = GEO[k]; tab = k; LANES = g.L; laneY = g.y; EW = g.EW; WW = g.WW; WH = g.WH; E0 = g.E0; E1 = g.E1; }; useGeo('main');
  const FAM = ['pc', 'console', 'laptop', 'tv', 'handheld', 'camera', 'music', 'tablet', 'watch', 'earbuds', 'speaker', 'headset', 'drone'];
  // the first model of a family opens its division and hangs off this family, or off the era's first phone when 0
  const ROOTS = {pc: 0, console: 'pc', laptop: 'console', tv: 'pc', handheld: 0, camera: 'handheld', music: 'handheld', tablet: 0, watch: 0, earbuds: 'watch', speaker: 'earbuds', headset: 0, drone: 'headset'};
  // upgrade lane shapes: [row, col, parents in the lane (none = the era's first phone)]
  const F6 = [[[0, 1], [0, 2, 0], [1, 2, 0], [0, 4, 1], [1, 4, 2], [0, 6, 3, 4]], [[0, 1], [1, 1], [0, 3, 0], [1, 3, 1], [0, 5, 2], [1, 5, 3]], [[1, 1], [0, 2, 0], [1, 3, 0], [0, 4, 1], [1, 5, 2], [0, 6, 3]], [[0, 1], [0, 2, 0], [0, 3, 1], [1, 3, 1], [0, 5, 2], [1, 5, 3]], [[1, 1], [1, 2, 0], [0, 3, 1], [1, 3, 1], [0, 4, 2], [1, 6, 3, 4]]];
  const L8 = [[[0, 1], [1, 1], [0, 2, 0], [1, 2, 1], [0, 4, 2], [1, 4, 3], [0, 5, 4], [1, 6, 5, 6]], [[1, 1], [0, 2, 0], [1, 2, 0], [0, 3, 1], [1, 4, 2], [0, 5, 3], [1, 5, 4], [0, 6, 5]], [[0, 1], [0, 2, 0], [1, 2, 0], [1, 3, 2], [0, 4, 1], [1, 5, 3], [0, 5, 4], [0, 6, 6]]];
  const G1 = [['chip', 'ram', 'store'], ['disp', 'batt', 'shell'], ['cam', 'audio', 'gpu', 'cool']], G2P = [0, 0, 1, 1, 2, 2];
  const TMIN = [3, 4, 5, 6, 8, 10, 12, 15], TMAX = [15, 25, 35, 45, 60, 75, 90, 120];
  const nice = (v, l) => { if (l) return l.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a); const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.round(v / p) * p; };
  const TNICE = [3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 90, 105, 120, 150, 180, 210, 240, 300, 360, 420, 480, 600, 720, 900, 1080, 1200, 1500, 1800, 2100, 2400, 2700, 3600, 4500, 5400, 6300, 7200, 9000, 10800, 12600, 14400];
  const nodes = [], by = {}, edges = [], noCam = (e, c) => !(e === 1 && c === 'cam'); // era 1 phones have no camera
  function mk(id, e, n, d, req, w, o = {}) {
    const f = Math.min(1, Math.max(0, Math.log(w / .4) / Math.log(7.5) * .95)), N = {id, n, d, e, tabs: [], req, rp: Math.max(1, nice(12 * Math.pow(8, e - 1) * w)), sec: nice(TMIN[e - 1] * Math.pow(TMAX[e - 1] / TMIN[e - 1], f), TNICE), fx: {}, ...o};
    if (!N.ic) { const k = Object.keys(N.fx)[0], F = N.fx.feat; N.ic = F ? (TREE_ICONS[F[0]] ? F[0] : F[0] === 'stores' ? 'store' : F[0] === 'services' ? 'service' : 'hype') : k; }
    nodes.push(N); return by[id] = N;
  }
  // shows a project in the tree that is being laid out. The first place is its home
  function put(id, lane, row, col) {
    const N = by[id], p = {tab, b: lane, ln: LANES[lane][0], row, col, x: (N.e - E0) * EW + 20 + CW / 2 + col * CW, y: laneY[lane] + row * CH + CH / 2}, v = Object.assign(Object.create(N), p); VW[tab].push(v); VM[tab][id] = v; N.tabs.push(tab); if (!N.tab) Object.assign(N, p); return N;
  }
  const add = (id, e, lane, row, col, n, d, req, w, o) => { mk(id, e, n, d, req, w, o); return put(id, lane, row, col); };
  const tn = (c, e) => CATS[c].t[e - 1].replace(/^./, x => x.toUpperCase()), low = t => /^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
  const lines = t => t.split('\n').map(l => l.split('|'));
  const fxOf = s => { const o = {}; if (s) s.split(',').forEach(p => { const [k, v] = p.split(' '); if (k === 'feat') (o.feat = o.feat || []).push(v); else o[k] = +v; }); return o; };
  for (let e = 1; e <= 8; e++) {
    const X = TREE_TXT[e];
    if (X.model) lines(X.model).forEach(([id, d]) => {
      const M = MOD[id];
      // one project opens a whole kind of device. After that every new look arrives with its era
      const i = FAM.indexOf(M.k), j = FAM.filter(k => DEV[k].a === e).indexOf(M.k), r = ROOTS[M.k];
      add(id, e, 1, kindsIn(e).indexOf(M.k) / 3 | 0, kindsIn(e).indexOf(M.k) % 3, DEV[M.k].n, d, r ? [r + e] : [], 1.7, {m: [id], ic: {tv: 'disp', camera: 'cam', music: 'audio', speaker: 'audio', handheld: 'console'}[M.k] || M.k, fam: M.k, fx: {feat: ['div:' + M.k]}});
    });
    const P = lines(X.parts), ids = (g, v) => g.filter(c => noCam(e, c)).map(c => partId(c, e, v));
    // the names say what you get, the old jokes moved into the text
    const say = ([n, d]) => `Code name: ${n}. ${d}`;
    [0, 1, 2].forEach(i => { const g = G1[i], ic = ['chip', 'disp', noCam(e, 'cam') ? 'cam' : 'audio'][i]; add('p' + e + '1' + i, e, 0, 0, i, tn(ic, e), say(P[[0, 1, 3][i]]), i ? ['p' + e + '1' + (i - 1)] : [], [.5, .8, 1.2][i], {p: ids(g, 1), ic}); });
    G2.forEach((g, i) => {
      const ic = noCam(e, g[0]) ? g[0] : 'audio', t = low(tn(ic, e)); mk('p' + e + '2' + i, e, 'Fast ' + t, say(P[4 + i]), ['p' + e + '1' + G2P[i]], 1.7 + i * .15, {p: [...ids(g, 2), ...ids(g, BRUTUS)], ic, n: (['Fast ', 'Bigger ', 'Brighter ', 'Stronger ', 'Fast ', ic === 'cam' ? 'Sharper ' : 'Louder '][i]) + t});
      mk('p' + e + '3' + i, e, 'Best ' + t, say(P[10 + i]), ['p' + e + '2' + i], 2.8 + i * .16, {p: [...ids(g, 3), ...ids(g, LUXOR)], ic, bolts: (g.length > 1 ? 3 : 2) + (e >> 1)});
    });
    const Q = lines(X.soft), a = i => 'app' + e + i, os = v => ({os: ['os' + e + v], ic: 'os'}), ap = i => ({app: [a(i)], ic: 'app'});
    add('os' + e + '1', e, 0, 1, 1, Q[0][0], Q[0][1], [], 1.1, os(1)); useGeo('soft'); put('os' + e + '1', 0, 0, 0); add(a(2), e, 1, 0, 0, Q[2][0], Q[2][1], [], .45, ap(2)); add(a(3), e, 1, 0, 1, Q[3][0], Q[3][1], [a(2)], .6, ap(3)); add(a(4), e, 1, 0, 2, Q[4][0], Q[4][1], [a(3)], .9, ap(4)); add(a(5), e, 1, 1, 2, Q[5][0], Q[5][1], [a(4)], 1.3, ap(5));
    add('svc' + e, e, 0, 0, 1, Q[6][0], Q[6][1], ['os' + e + '1'], 1.2, {fx: fxOf(Q[6][2])}); add('os' + e + '2', e, 0, 0, 2, Q[1][0], Q[1][1], ['svc' + e, a(4)], 2.4, os(2));
    useGeo('co'); [['fac', 0, F6[(e + 3) % 5]], ['biz', 1, F6[(e * 2 - 2) % 5]], ['lab', 2, L8[(e - 1) % 3]]].forEach(([k, lane, sh]) => lines(X[k]).forEach(([n, d, f], i) => {
      const fx = fxOf(f), [r, c, ...pr] = sh[i], big = fx.labs ? 1 : fx.lines || fx.products || fx.contracts ? .4 : 0; add(k + e + i, e, lane, r, c, n, d, pr.length ? pr.map(j => k + e + j) : [], Math.min(3, .25 + c * .34 + big), {fx});
    })); useGeo('main');
    // only the main parts and the operating system lead to the next era. Everything else is there because it is useful
    if (e < 8) { const [n, d] = X.key.split('|'); add('key' + e, e, 0, 1, 2, n, d, ['p' + e + '12', 'os' + e + '1'], 3, {rp: nice(60 * Math.pow(9, e - 1) * [2.5, 2.5, 3, 3, 4, 5, 6][e - 1]), sec: [20, 30, 45, 60, 75, 90, 120][e - 1], next: e + 1, ic: 'key'}); }
  }

  // ---- one tree per device: a row for every kind of part, then its tech and extras
  DEVS.forEach(D => { useGeo(D.k); const k = D.k, v = SPECV[k], N1 = DEV1[k], L = GL[k], T0 = L.length; for (const e of eras(D)) {
    const root = k === 'phone' ? [] : [k + D.a], u = uses(k, e), cs = own4(k, e), nid = i => k + '_' + e + i;
    L.forEach((l, li) => {
      if (l.g.some(c => u[c])) { put('p' + e + '2' + l.i, li, 0, 0); put('p' + e + '3' + l.i, li, 0, 1); }
      let last = null; cs.forEach((c, i) => { if (!l.g.includes(c)) return; const p = part(partId(c, e, v)), id = nid('p' + i); add(id, e, li, last ? 1 : 0, 2, p.n, `Our own ${CATS[c].n.toLowerCase()} design, shaped to fit ${/^(PC|TV)/.test(D.n) ? D.n : D.n.toLowerCase()} and nothing else.`, last ? [last] : root, [.7, 1.15, .85, 1.3][i], {p: [p.id], ic: {store: 'ram', shell: 'phone'}[c] || c, bolts: i & 1 ? 1 + (e >> 1) : 0}); last = id; });
    });
    techE(k, e).forEach((x, i, l) => add(nid('t' + x.sl), e, T0, i / 3 | 0, i % 3, x.n, x.d + '.', i % 3 ? [nid('t' + l[i - 1].sl)] : root, .45 + i * .1, {ex: x.id, ic: {store: 'ram', shell: 'phone'}[x.f] || x.f}));
    [0, 1].forEach(j => { const x = EXTRA['x' + k + e + j]; add(nid('x' + j), e, T0 + 1, 0, j, x.n, x.d + '.', j ? [nid('x0')] : root, [.6, 1][j], {ex: x.id, ic: EXE[x.f] ? EXE[x.f][1] : {store: 'ram', shell: 'phone'}[x.f] || x.f}); });
    add(nid('k0'), e, T0 + 1, 0, 2, N1 + ' ' + KNOW[e][0], KNOWT[0], root, 1.2, {ic: 'demand', fx: {['dm:' + k]: 10, ['cx:' + k]: 4}});
  } }); useGeo('main');
  { const core = n => { if (n.core) return; n.core = 1; n.req.forEach(r => core(by[r])); }; nodes.filter(n => n.next).forEach(core); nodes.forEach(n => { if (!n.next) n.rp = nice(n.rp * (n.core ? [1.4, 1.8, 2, 2.4, 3, 3, 3][n.e - 1] : 1.25)); if (n.core) n.bolts = 0; }); } // needed projects never cost gems
  const coreOf = e => nodes.filter(n => n.core && n.e === e);
  // The next era also needs 60% of a phone tree's worth of device research. Any kind of device counts, and it never takes gems
  const isTech = n => !n.core && n.tabs.some(t => DEV[t]), GOAL = [1, 2, 3, 4, 5, 6, 7].map(e => Math.round(VW.phone.filter(n => n.e === e).length * .6)), goal = e => GOAL[e - 1] || 0;
  const tech = (e, soon) => nodes.filter(n => n.e === e && isTech(n) && (has(n.id) || soon && pend(n.id))).length, techOk = (n, soon) => !n.next || tech(n.e, soon) >= goal(n.e);

  // ---- elbow lines: try a few routes and keep the first one that touches no node
  const hits = (p, a, b) => { for (let i = 1; i < p.length; i++) { const [x1, y1] = p[i - 1], [x2, y2] = p[i], l = Math.min(x1, x2), r = Math.max(x1, x2), t = Math.min(y1, y2), m = Math.max(y1, y2); for (const n of VW[a.tab]) if (n !== a && n !== b && n.e >= a.e && n.e <= b.e && l < n.x + W / 2 + 2 && r > n.x - W / 2 - 2 && t < n.y + H / 2 + 2 && m > n.y - H / 2 - 2) return n; } return null; };
  function route(a, b) {
    const x1 = a.x + W / 2, x2 = b.x - W / 2, y1 = a.y, y2 = b.y, g1 = x1 + 12, g2 = x2 - 12, h = H / 2;
    if (a.x === b.x) return Math.abs(y2 - y1) <= CH ? [[a.x, y1 + h], [a.x, y2 - h]] : [[x1, y1], [g1, y1], [g1, y2], [x1, y2]];
    const s = Math.sign(y2 - y1) || 1, c = [[[x1, y1], [g1, y1], [g1, y2], [x2, y2]], [[x1, y1], [g2, y1], [g2, y2], [x2, y2]]];
    for (const y of [y1 + s * (h + 12), y1 - s * (h + 12), y2 - s * (h + 12), y2 + s * (h + 12)]) c.push([[x1, y1], [g1, y1], [g1, y], [g2, y], [g2, y2], [x2, y2]]);
    return c.find(p => !hits(p, a, b)) || c[2];
  }
  for (const t in VW) VW[t].forEach(b => b.req.forEach((r, i) => { const a = VM[t][r]; if (!a || b.fam && i) return; const p = route(a, b).filter((q, j, l) => !j || q[0] !== l[j - 1][0] || q[1] !== l[j - 1][1]), xs = p.map(q => q[0]), ys = p.map(q => q[1]); edges.push({a, b, tab: a.tab, p, l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), m: Math.max(...ys)}); }));

  // ---- rules
  const QMAX = 5; let sums = {}, from = null, busy = false, badgeAt = 0, badgeV = false;
  const has = id => !!S.res[id] || !!(by[id] && by[id].next && S.era >= by[id].next);
  const eraOk = n => n.e <= S.era || has('key' + (n.e - 1));
  const fresh_ = () => { if (from !== S.res) { sums = {}; from = S.res; } };
  const sum = k => { fresh_(); if (sums[k] == null) { let t = 0; for (const n of nodes) if (n.fx[k] && S.res[n.id]) t += n.fx[k]; sums[k] = t; } return sums[k]; };
  const flag = f => { fresh_(); const k = 'feat ' + f; if (sums[k] == null) sums[k] = nodes.some(n => n.fx.feat && S.res[n.id] && n.fx.feat.includes(f)); return sums[k]; };
  const slots = () => 1 + sum('labs') + pk('lab');
  const cost = n => ({rp: Math.max(1, +(n.rp * RPM[n.e] * Math.max(.1, 1 - .1 * pk('notes'))).toPrecision(3)), bolts: n.bolts || 0});
  const time = n => n.sec / (1 + sum('rush') / 100) * rush();
  const inLab = id => S.labs.find(l => l.id === id), pend = id => S.rq.includes(id) || !!inLab(id);
  const afford = n => { const c = cost(n); return S.rp >= c.rp && S.rare >= c.bolts; };
  const available = n => !!n && !has(n.id) && !pend(n.id) && eraOk(n) && n.req.every(has) && techOk(n);
  const queueable = n => !!n && !has(n.id) && !pend(n.id) && (eraOk(n) || pend('key' + (n.e - 1))) && n.req.every(r => has(r) || pend(r)) && techOk(n, 1);
  const speedCost = s => s <= 30 ? 0 : Math.ceil(Math.pow(s / 60, .75));
  const left = l => Math.max(0, (l.end - now()) / 1000);
  const run = (id, t) => S.labs.push({id, st: t, end: t + time(by[id]) * 1000});
  const pull = t => { for (let i = 0; i < S.rq.length && S.labs.length < slots();) { const n = by[S.rq[i]]; if (!n) S.rq.splice(i, 1); else if (n.req.every(has) && eraOk(n) && techOk(n)) { S.rq.splice(i, 1); run(n.id, t); } else i++; } };
  // pays up front, both for a lab and for the queue. Returns 'lab', 'queue' or false
  function start(id) {
    const n = by[id], free = S.labs.length < slots(), go = available(n) && free; if (!(go || queueable(n) && S.rq.length < QMAX) || !afford(n)) return false;
    const c = cost(n); S.rp -= c.rp; S.rare -= c.bolts; badgeAt = 0; if (go) run(id, now()); else S.rq.push(id); return go ? 'lab' : 'queue';
  }
  // full refund. Queued nodes that were waiting for this one leave the queue too
  function cancel(id) {
    const q = S.rq.indexOf(id), l = inLab(id); if (q < 0 && !l) return false; const c = cost(by[id]); if (l) S.labs.splice(S.labs.indexOf(l), 1); else S.rq.splice(q, 1);
    S.rp += c.rp; S.rare += c.bolts; badgeAt = 0; S.rq.filter(i => by[i].req.includes(id)).forEach(cancel); if (!busy) pull(now()); return true;
  }
  function tick() {
    if (busy) return []; busy = true; const out = [], t = now();
    try {
      for (let g = 0; g < 999; g++) {
        S.labs = S.labs.filter(l => by[l.id] && !S.res[l.id]); const l = S.labs.reduce((a, b) => b.end <= t && (!a || b.end < a.end) ? b : a, null); if (!l) break;
        S.labs.splice(S.labs.indexOf(l), 1); S.res[l.id] = 1; dirty(); const n = by[l.id]; out.push(n);
        if (root_() && t - l.end < 3000) { buzz(25); pop = {id: n.id, t: performance.now()}; }
        try { onResearch(n); } catch (e) { console.error(e); } pull(l.end);
      }
      pull(t);
    } finally { busy = false; }
    if (out.length && root_()) repaint(); return out;
  }
  function finishNow(id) { const l = inLab(id); if (!l) return false; const c = speedCost(left(l)); if (S.rare < c) return false; S.rare -= c; l.end = now(); tick(); return true; }
  function dirty() { sums = {}; badgeAt = 0; want(); }
  const badge = () => { const t = now(); if (Math.abs(t - badgeAt) > 700) { badgeAt = t; badgeV = S.labs.length < slots() && (o => nodes.some(n => n.e <= S.era + 1 && available(n) && afford(n) && n.tabs.some(t => o.includes(t))))(open()); } return badgeV; };
  const cheapest = () => { let b = null; for (const n of VW[tab]) if (n.e <= S.era + 1 && available(n)) { const k = (afford(n) ? 0 : 1e30) + cost(n).rp; if (!b || k < b.k) b = {k, n}; } return b && b.n; };

  // the next thing to do on the way to the next era
  const techStep = () => { const o = open(); return nodes.filter(n => n.e === S.era && !n.bolts && isTech(n) && available(n) && n.tabs.some(t => o.includes(t))).sort((a, b) => a.rp - b.rp)[0]; };
  const step = () => { const l = coreOf(S.era).filter(n => !has(n.id)); return l.find(available) || tech(S.era, 1) < goal(S.era) && techStep() || l.find(n => queueable(n)) || l[0] || null; };

  // ---- words for effects
  const pc = (a, b) => v => `${a}${v}%${b}`, one = t => () => t;
  const FXW = {speed: pc('Factory runs ', ' faster'), demand: pc('', ' more people want your devices'), price: pc('Buyers will pay ', ' more'), cost: pc('Parts cost ', ' less'), rp: pc('Researchers work ', ' faster'), hype: pc('Launches get ', ' more hype'), defect: pc('', ' fewer faulty units'), service: pc('Apps earn ', ' more'), hand: pc('Hand-built devices pay ', ' more'), bolts: pc('Find ', ' more gems'), rush: pc('Labs finish research ', ' faster'), store: pc('Stores sell ', ' more'), offp: pc('Earn ', ' more while you are away'),
    offh: v => `Keep earning for ${v} more hours while you are away`, buffer: v => `Store ${v} more seconds of finished stock`, labs: v => `${v} more lab, so you can research more at once`, products: v => `${v} more product on sale at the same time`, lines: v => `${v} more factory line`, contracts: v => `${v} more contract at the same time`, magnet: one('Parts snap into place from further away'), driver: one('Screws turn faster and forgive more'), iron: one('Soldering forgives more wobble'), scope: one('Faults are easier to spot in repairs')};
  const FEAT = {ads: 'Opens ad campaigns', contracts: 'Opens big contracts', regions: 'Opens other countries', stores: 'Opens your own stores', services: 'Opens app and service income', auto: 'Opens the automatic line upgrader', keynote: 'Opens launch shows', trade: 'Opens trade-ins'};
  const fxw = k => FXW[k] || (k.startsWith('dm:') ? pc('', ` more people want your ${DEV[k.slice(3)].n.toLowerCase().replace(/^pcs$/, 'PCs').replace(/^tvs$/, 'TVs')}`) : pc(`${DEV[k.slice(3)].n} cost `, ' less to make'));
  const words = n => [
    ...(n.fx.feat || []).map(f => [n.ic, f.startsWith('div:') ? `Opens the ${DEV[f.slice(4)].n} division. You get a new look for it in every era` : FEAT[f]]),
    ...(n.p ? [[n.ic, 'New parts: ' + n.p.map(i => part(i).n).join(', ') + '. ' + MAKERS[part(n.p[0]).v].s]] : []), ...(n.bolts ? [['bolts', 'Gem parts give your devices better scores. You never need them to reach the next era']] : []), ...(n.ex ? [[n.ic, EXTRA[n.ex].sl ? `New ${TECHS[EXTRA[n.ex].k].find(s => s.s === EXTRA[n.ex].sl).n.toLowerCase()} for your ${DEV[EXTRA[n.ex].k].n.replace(/^(?!PC|TV)./, c => c.toLowerCase())}: ${exWord(EXTRA[n.ex]).toLowerCase()}` : `New add-on: ${exWord(EXTRA[n.ex]).replace(/^./, c => c.toLowerCase())}`]] : []), ...(n.os || []).map(i => ['os', `New operating system with room for ${OS_[i].slots} apps, quality ${OS_[i].soft} of 10`]), ...(n.app || []).map(i => ['app', `New app: ${APP_[i].n}`]),
    ...Object.keys(n.fx).filter(k => k !== 'feat').map(k => [k.startsWith('dm:') ? 'demand' : k.startsWith('cx:') ? 'cost' : k, fxw(k)(n.fx[k])]), ...(n.next ? [['key', `Moves the company to ${ERAS[n.next].n}, ${ERAS[n.next].y === '????' ? 'whenever that is' : ERAS[n.next].y}`]] : [])];

  // ---- the map
  const V = {x: 0, y: 0, z: 1, set: false, era: 0}, TH = {}, P2 = {}, WRAP = {}, RUL = 34; let cv, c2, map, top_, card, vw = 1, vh = 1, sel = null, raf = 0, iv = 0, ro = null, sig = '', topK = '', cardK = '', cardH = 0, anim = null, pop = null, beforeAll = null;
  const root_ = () => cv && cv.isConnected ? cv : null, want = () => { if (!raf && root_()) raf = requestAnimationFrame(frame); };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };
  const COL = ERAS.map((E, i) => i ? {bg: mix(E.mat, '#ffffff', .78), done: mix(E.mat, E.deep, .45), deep: E.deep, mat: E.mat} : 0), FONT = '"Saira Semi Condensed",system-ui,sans-serif';
  const ico = (k, cls = '') => `<svg class="tr-i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${TREE_ICONS[k]}"/></svg>`;
  function glyph(k, x, y, s, col, w = 2) { const p = P2[k] || (P2[k] = new Path2D(TREE_ICONS[k])); c2.save(); c2.translate(x - s / 2, y - s / 2); c2.scale(s / 24, s / 24); c2.strokeStyle = col; c2.lineWidth = w; c2.lineCap = c2.lineJoin = 'round'; c2.stroke(p); c2.restore(); }
  function rr(x, y, w, h, r) { c2.beginPath(); c2.moveTo(x + r, y); c2.arcTo(x + w, y, x + w, y + h, r); c2.arcTo(x + w, y + h, x, y + h, r); c2.arcTo(x, y + h, x, y, r); c2.arcTo(x, y, x + w, y, r); c2.closePath(); }
  function wrap(n) { // two lines at most, measured once
    if (WRAP[n.id]) return WRAP[n.id]; const fit = s => c2.measureText(s).width <= W - 8, o = ['']; n.n.split(' ').forEach(w => { const l = o[o.length - 1], t = l ? l + ' ' + w : w; if (fit(t) || !l) o[o.length - 1] = t; else o.push(w); });
    if (o.length > 2) { let s = o.slice(1).join(' '); while (s && !fit(s + '…')) s = s.slice(0, -1); o.splice(1, 9, s.trim() + '…'); } return WRAP[n.id] = o;
  }
  const state = n => has(n.id) ? 'done' : inLab(n.id) ? 'lab' : S.rq.includes(n.id) ? 'queue' : available(n) ? afford(n) ? 'go' : 'poor' : 'lock';
  function thumb_(id) { if (TH[id] === undefined) { TH[id] = null; Bench.want(id, {}, u => { const i = new Image(); i.onload = () => { TH[id] = i; want(); }; i.src = u; }); } return TH[id]; }
  function node(n, t) {
    const s = state(n), z = V.z, x = n.x - W / 2, y = n.y - H / 2, C = COL[n.e], fill = s === 'done' ? C.done : s === 'lab' ? '#14171c' : s === 'go' ? '#ffd21f' : s === 'lock' ? 'rgba(255,255,255,.5)' : '#ffffff', ink = s === 'done' || s === 'lab' ? '#ffffff' : s === 'lock' ? '#4b535e' : '#14171c';
    if (n.core) { rr(x - 6, y - 6, W + 12, H + 12, 18); c2.lineWidth = Math.max(5, 2.5 / z); c2.strokeStyle = C.deep; c2.stroke(); } // a thick frame: needed for the next era
    else if (tab === 'main' && z > .3) { rr(x - 5, y - 5, W + 10, H + 10, 17); c2.setLineDash([3, 6]); c2.lineCap = 'round'; c2.lineWidth = 2; c2.strokeStyle = 'rgba(20,23,28,.5)'; c2.stroke(); c2.setLineDash([]); c2.lineCap = 'butt'; } // a dotted frame: optional
    if (z > .3) rr(x, y, W, H, 13); else { c2.beginPath(); c2.rect(x, y, W, H); } c2.fillStyle = fill; c2.fill();
    if (s === 'poor' || s === 'queue') { if (s === 'queue') c2.setLineDash([7, 5]); c2.lineWidth = 2.5; c2.strokeStyle = '#14171c'; c2.stroke(); c2.setLineDash([]); }
    if (sel === n.id) { rr(x - 4, y - 4, W + 8, H + 8, 16); c2.lineWidth = Math.max(3.5, 2.5 / z); c2.strokeStyle = '#14171c'; c2.stroke(); }
    if (pop && pop.id === n.id) { const k = (performance.now() - pop.t) / 700; if (k < 1) { rr(x - 30 * k, y - 30 * k, W + 60 * k, H + 60 * k, 13 + 20 * k); c2.lineWidth = 8 * (1 - k); c2.strokeStyle = '#ffd21f'; c2.stroke(); } }
    const text = z >= .62, iy = text ? y + 31 : n.y, sc = text ? 1 : 1.5; if (z < .13) return;
    const im = n.m && z > .3 && thumb_(n.m[0]);
    if (im) { const q = (s === 'lab' ? 32 : 50) * sc; c2.save(); if (s === 'lock') c2.globalAlpha = .4; rr(n.x - q / 2, iy - q / 2, q, q, 10); c2.fillStyle = C.mat; c2.fill(); c2.clip(); c2.drawImage(im, n.x - q / 2, iy - q / 2, q, q); c2.restore(); }
    else glyph(n.ic, n.x, iy, (s === 'lab' ? 24 : 32) * sc, s === 'lock' ? '#7c8591' : ink, 1.9);
    const l = s === 'lab' && inLab(n.id); if (l) { const f = Math.min(1, (now() - l.st) / Math.max(1, l.end - l.st)); c2.lineWidth = 5 * sc; c2.lineCap = 'round'; c2.beginPath(); c2.arc(n.x, iy, 24 * sc, 0, 7); c2.strokeStyle = 'rgba(255,255,255,.25)'; c2.stroke(); c2.beginPath(); c2.arc(n.x, iy, 24 * sc, -Math.PI / 2, -Math.PI / 2 + Math.max(.02, f) * Math.PI * 2); c2.strokeStyle = '#ffd21f'; c2.stroke(); }
    const dot = (bg, g, col) => { c2.beginPath(); c2.arc(x + W - 11, y + 11, 11, 0, 7); c2.fillStyle = bg; c2.fill(); if (g) glyph(g, x + W - 11, y + 11, 14, col, 3); };
    if (z > .3) { if (s === 'done') dot('#ffffff', 'check', C.done); else if (s === 'lock') glyph('lock', x + W - 14, y + 14, 15, '#5d6672', 2.4); else if (s === 'queue') { dot('#14171c'); if (z > .45) { c2.fillStyle = '#ffffff'; c2.font = '700 14px ' + FONT; c2.textAlign = 'center'; c2.fillText(S.rq.indexOf(n.id) + 1, x + W - 11, y + 16); } } }
    if (n.core && !n.next && s !== 'done' && z > .3) { c2.beginPath(); c2.arc(x + 12, y + 12, 11, 0, 7); c2.fillStyle = C.deep; c2.fill(); glyph('key', x + 12, y + 12, 14, '#ffd21f', 2.6); } // needed for the next era
    if (!text) return; c2.textAlign = 'center'; c2.fillStyle = ink; c2.font = '600 14px ' + FONT; const o = wrap(n); o.forEach((r, i) => c2.fillText(r, n.x, y + (o.length > 1 ? 65 : 74) + i * 15));
    if (s === 'go' || s === 'poor' || l) { // what it costs, or how long is left
      const c = cost(n), T = l ? dur(Math.ceil(left(l))) : fmt(c.rp), b = !l && c.bolts, tw = c2.measureText(T).width, bw = b ? c2.measureText(b).width + 21 : 0, w = tw + bw + (l ? 16 : 32), px = n.x - w / 2, py = y + H - 7, bad = '#ff9b8c';
      rr(px, py, w, 20, 10); c2.fillStyle = l ? '#ffd21f' : '#14171c'; c2.fill(); c2.textAlign = 'left'; if (l) { c2.fillStyle = '#14171c'; c2.fillText(T, px + 8, py + 15); return; }
      const c1 = S.rp < c.rp ? bad : '#ffffff', c3 = S.rare < c.bolts ? bad : '#ffffff'; glyph('rp', px + 14, py + 10, 14, c1, 2.4); c2.fillStyle = c1; c2.fillText(T, px + 24, py + 15); if (b) { glyph('bolts', px + 33 + tw, py + 10, 14, c3, 2.4); c2.fillStyle = c3; c2.fillText(b, px + 42 + tw, py + 15); }
    }
  }
  // the buttons that open the other trees. A kind of device you can research in this era turns into its button once you have it
  const TI = {main: 'key', co: 'speed', soft: 'os', tv: 'disp', camera: 'cam', music: 'audio', speaker: 'audio', handheld: 'console'}, TNM = k => k === 'main' ? 'Next era' : k === 'co' ? 'Company' : k === 'soft' ? 'Software' : DEV[k].n;
  function tiles(vis) {
    const g = GEO.main, o = [], at = (e, i) => ({x: (e - 1) * g.EW + 20 + CW / 2 + i % 3 * CW, y: g.y[1] + (i / 3 | 0) * CH + CH / 2});
    for (let e = 1; e <= vis; e++) {
      const L = kindsIn(e); L.forEach((k, i) => { const n = k !== 'phone' && by[k + DEV[k].a], own = !n || has(n.id); if (own || DEV[k].a < e) o.push({k, e, id: n && n.e === e ? n.id : 0, need: own ? 0 : n.id, ...at(e, i)}); }); ['soft', 'co'].forEach((k, i) => o.push({k, e, ...at(e, L.length + i)}));
    } return o;
  }
  function tile(t) {
    const x = t.x - W / 2, y = t.y - H / 2, z = V.z, L = VW[t.k].filter(n => n.e === t.e), d = L.filter(n => has(n.id)).length, nw = !t.need && L.some(n => available(n) && afford(n)); rr(x, y, W, H, 13); c2.fillStyle = t.need ? '#5d6672' : '#14171c'; c2.fill(); glyph(TI[t.k] || t.k, t.x, y + (z >= .62 ? 28 : H / 2), z >= .62 ? 32 : 46, t.need ? '#ffffff' : '#ffd21f', 1.9);
    if (nw && z > .3) { c2.beginPath(); c2.arc(x + W - 11, y + 11, 6, 0, 7); c2.fillStyle = '#ff6a4d'; c2.fill(); }
    if (z < .62) return; c2.textAlign = 'center'; c2.fillStyle = '#ffffff'; c2.font = '700 15px ' + FONT; c2.fillText(TNM(t.k), t.x, y + 62, W - 10); c2.font = '500 13px ' + FONT; c2.fillStyle = t.need ? '#ffffff' : '#c3cad3'; c2.fillText(t.need ? 'Not yet' : d === L.length ? 'All done' : `${d} of ${L.length}`, t.x, y + 80);
  }
  function frame(t) {
    raf = 0; if (!root_()) return; const z = V.z;
    if (anim) { const k = Math.min(1, (t - anim.t) / anim.d), q = 1 - Math.pow(1 - k, 3); if (anim.v) { V.x += anim.v[0]; V.y += anim.v[1]; anim.v[0] *= .93; anim.v[1] *= .93; if (Math.hypot(...anim.v) * z < .4) anim = null; } else { V.z = anim.a[2] * Math.pow(anim.b[2] / anim.a[2], q); const [ax, ay, az] = anim.a, [bx, by_, bz] = anim.b; V.x = ax + vw / az / 2 + (bx + vw / bz / 2 - ax - vw / az / 2) * q - vw / V.z / 2; V.y = ay + vh / az / 2 + (by_ + vh / bz / 2 - ay - vh / az / 2) * q - vh / V.z / 2; if (k >= 1) anim = null; } clampV(); }
    draw(); if (anim || pop && performance.now() - pop.t < 700) want();
  }
  function draw() {
    const D = cv.width / vw, z = V.z, x0 = V.x, y0 = V.y, x1 = x0 + vw / z, y1 = y0 + vh / z, vis = Math.min(E1, S.era + 1); c2.setTransform(D, 0, 0, D, 0, 0); c2.fillStyle = COL[Math.min(8, Math.max(1, S.era))].deep; c2.fillRect(0, 0, vw, vh);
    c2.setTransform(D * z, 0, 0, D * z, -x0 * z * D, -y0 * z * D); c2.textBaseline = 'alphabetic';
    for (let e = E0; e <= vis; e++) { const X = (e - E0) * EW; if (X > x1 || X + EW < x0) continue; c2.fillStyle = COL[e].bg; c2.fillRect(X, y0, EW + .5, y1 - y0); c2.fillStyle = 'rgba(255,255,255,.34)'; LANES.forEach(([, r], i) => { if (i % 2 === 0) c2.fillRect(X, laneY[i] - LG / 2, EW + .5, r * CH + LG); }); }
    // lines, one path per look
    const B = [[], [], []]; for (const g of edges) if (g.tab === tab && g.b.e <= vis && g.r >= x0 && g.l <= x1 && g.m >= y0 && g.t <= y1) B[has(g.b.id) ? 2 : has(g.a.id) ? 1 : 0].push(g);
    B.forEach((l, i) => { if (!l.length) return; c2.beginPath(); l.forEach(({p}) => { c2.moveTo(...p[0]); for (let j = 1; j < p.length - 1; j++) c2.arcTo(p[j][0], p[j][1], p[j + 1][0], p[j + 1][1], Math.min(9, Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]) / 2, Math.hypot(p[j][0] - p[j + 1][0], p[j][1] - p[j + 1][1]) / 2)); c2.lineTo(...p[p.length - 1]); }); c2.lineWidth = Math.max([2, 3, 4][i], [.7, 1, 1.4][i] / z); c2.strokeStyle = ['rgba(20,23,28,.2)', 'rgba(20,23,28,.75)', COL[Math.max(1, S.era)].done][i]; c2.stroke(); });
    if (sel && VM[tab][sel] && by[sel].e <= vis) { c2.beginPath(); edges.forEach(g => { if (g.tab !== tab || g.b.id !== sel) return; c2.moveTo(...g.p[0]); g.p.slice(1).forEach(q => c2.lineTo(...q)); }); c2.lineWidth = Math.max(4, 2 / z); c2.strokeStyle = '#14171c'; c2.lineJoin = 'round'; c2.stroke(); } // the chosen node shows its own roots
    const TL = tab === 'main' ? tiles(vis) : [], isT = new Set(TL.map(t => t.id)); TL.forEach(t => { if (t.x + 60 > x0 && t.x - 60 < x1 && t.y + 62 > y0 && t.y - 62 < y1) tile(t); });
    for (const n of VW[tab]) if (n.e <= vis && !isT.has(n.id) && n.x + 60 > x0 && n.x - 60 < x1 && n.y + 62 > y0 && n.y - 62 < y1) node(n);
    // screen space: fog, lane names, era ruler
    c2.setTransform(D, 0, 0, D, 0, 0); c2.textAlign = 'left';
    for (let e = vis + 1; e <= E1; e++) { const l = ((e - E0) * EW - x0) * z, r = l + EW * z; if (l > vw || r < 0) continue; c2.fillStyle = COL[e].deep; c2.fillRect(l, 0, r - l + 1, vh); c2.save(); c2.beginPath(); c2.rect(l, 0, r - l, vh); c2.clip(); c2.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 9; i++) { c2.beginPath(); c2.arc(l + (r - l) * (i * .37 % 1), vh * (.12 + i * .29 % .9), (90 + i * 23) * Math.min(1, z * 2), 0, 7); c2.fill(); } const cx = (Math.max(l, 0) + Math.min(r, vw)) / 2; c2.textAlign = 'center'; if (r - l > 90) { glyph('lock', cx, vh * .4 - 34, 30, '#ffffff'); c2.fillStyle = '#ffffff'; c2.font = '700 24px ' + FONT; c2.fillText(ERAS[e].n, cx, vh * .4 + 10, r - l - 12); } c2.restore(); }
    const leg = legend(); if (leg) { c2.fillStyle = '#14171c'; c2.fillRect(0, 0, LEG, vh); }
    const lx = leg ? 0 : Math.max(6, -x0 * z + 6), rx = ((vis - E0 + 1) * EW - x0) * z; c2.font = '700 13px ' + FONT; c2.textAlign = 'left'; const te = tab === 'main' && S.era < 8 && Math.floor((x0 + vw / z / 2) / EW) + E0 === S.era; LANES.forEach(([t], i) => { if (te && i) t = `Device tech, ${Math.min(goal(S.era), tech(S.era))} of ${goal(S.era)} needed`; const y = (laneY[i] - LG / 2 - y0) * z, w = c2.measureText(t).width + 16; if (leg) { c2.fillStyle = '#ffffff'; c2.fillText(t, 8, (laneY[i] - LG / 2 + LANES[i][1] * CH / 2 + LG / 2 - y0) * z + 5, LEG - 14); return; } if (z < .4 || y < 8 || y > vh || lx + w > rx) return; rr(lx, y - 1, w, 21, 7); c2.fillStyle = 'rgba(20,23,28,.8)'; c2.fill(); c2.fillStyle = '#ffffff'; c2.fillText(t, lx + 8, y + 14); });
    for (let e = E0; e <= E1; e++) { const l = ((e - E0) * EW - x0) * z, r = l + EW * z; if (l > vw || r < 0) continue; c2.fillStyle = COL[e].deep; c2.fillRect(l, 0, r - l + 1, RUL); c2.fillStyle = COL[e].mat; c2.fillRect(l, RUL - 4, r - l + 1, 4); c2.save(); c2.beginPath(); c2.rect(l, 0, r - l - 4, RUL); c2.clip(); c2.fillStyle = '#ffffff'; c2.font = '700 16px ' + FONT; const X = Math.max(l, leg ? LEG : 0) + 10, w = c2.measureText(ERAS[e].n).width; if (l + 14 + w > r) { c2.font = '700 14px ' + FONT; c2.fillText(ERAS[e].y, X, 21); c2.restore(); continue; } c2.fillText(ERAS[e].n, X, 21); c2.font = '500 14px ' + FONT; c2.fillStyle = 'rgba(255,255,255,.85)'; c2.fillText(ERAS[e].y, X + w + 9, 21); c2.restore(); }
  }
  // ---- moving around
  const LEG = 98, legend = () => V.z < .4 && V.z > .15;
  const zMin = () => Math.min(.12, vw / WW), padB = () => (cardH ? cardH + 14 : 70);
  function clampV() { V.z = Math.max(zMin(), Math.min(1.6, V.z)); const z = V.z, w = vw / z, mx = 24 / z, ml = (legend() ? LEG + 8 : 24) / z, t = -(RUL + 4 + (sel && cardH ? Math.max(0, (vh - RUL - cardH) / 2 - (24 + CH / 2) * z) : 0)) / z, b = WH + padB() / z - vh / z; V.x = w > WW + 2 * mx ? (WW - w) / 2 : Math.max(-ml, Math.min(WW + mx - w, V.x)); V.y = b < t ? t : Math.max(t, Math.min(b, V.y)); }
  function to(x, y, z = V.z) { const o = [V.x, V.y, V.z]; V.x = x; V.y = y; V.z = z; clampV(); const b = [V.x, V.y, V.z]; if (!root_()) return; if (matchMedia('(prefers-reduced-motion:reduce)').matches) anim = null; else { [V.x, V.y, V.z] = o; anim = {t: performance.now(), d: 320, a: o, b}; } want(); }
  const Z0 = () => tab === 'co' ? 1 : Math.min(1, vw / EW); // small trees fit the screen, one era at a time
  // the zoom stays as it is, and the project moves to the middle of what the card leaves free
  function focus(id) { const n = VM[tab][id] || by[id], z = V.z; if (!n) return; const free = vh - RUL - (cardH || 60); to(tab !== 'co' && Math.abs(z - Z0()) < .01 ? (n.e - E0) * EW : n.x - vw / z / 2, n.y - (RUL + free / 2) / z, z); }
  const home_ = e => [(Math.min(E1, Math.max(E0, e)) - E0) * EW, -(RUL + 4)];
  const zoomAt = (x, y, k) => { const z = Math.max(zMin(), Math.min(1.6, V.z * k)); V.x += x / V.z - x / z; V.y += y / V.z - y / z; V.z = z; clampV(); want(); };
  function tapAt(x, y) { const wx = V.x + x / V.z, wy = V.y + y / V.z, s = Math.max(0, 22 / V.z - W / 2), e = Math.floor(wx / EW) + E0; if (y < RUL && e >= E0 && e <= E1) return e > S.era + 1 ? fog(e) : to(...home_(e), Math.max(Math.min(.9, Z0()), V.z)); if (e > S.era + 1) return fog(e); if (tab === 'main') { const t = tiles(Math.min(8, S.era + 1)).find(t => Math.abs(t.x - wx) < W / 2 + 6 + s && Math.abs(t.y - wy) < H / 2 + 6 + s); if (t) { Snd.tick(); return t.need ? pick(t.need, 1) : go(t.k, t.e); } } let b = null, bd = 1e9; for (const n of VW[tab]) { const dx = Math.abs(n.x - wx), dy = Math.abs(n.y - wy); if (n.e <= S.era + 1 && dx < W / 2 + 4 + s && dy < H / 2 + 8 + s && dx + dy < bd) { bd = dx + dy; b = n; } } pick(b && b.id); }
  const fog = e => { if (e <= E1) UI.toast(`Reach ${ERAS[e - 1].n} to see what is in here`); };
  function pick(id) { if (id && !VM[tab][id]) { const o = open(), T1 = by[id].tabs; go(T1.find(t => o.includes(t)) || T1[0]); } sel = id || null; if (id) { Snd.tick(); buzz(8); } paintCard(); if (id) focus(id); want(); }
  function hook() {
    const P = new Map(); let mv = 0, t0 = 0, vx = 0, vy = 0, lt = 0, multi = false; const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (_) {} if (!P.size) { mv = 0; multi = false; t0 = e.timeStamp; vx = vy = 0; } else multi = true; P.set(e.pointerId, at(e)); lt = e.timeStamp; anim = null; });
    cv.addEventListener('pointermove', e => {
      const a = P.get(e.pointerId); if (!a) return; const b = at(e), dx = b[0] - a[0], dy = b[1] - a[1];
      if (P.size === 1) { mv += Math.hypot(dx, dy); if (mv < 7) return; V.x -= dx / V.z; V.y -= dy / V.z; const dt = Math.max(1, e.timeStamp - lt), k = 16 / dt; vx = vx * .6 - dx * k * .4 / V.z; vy = vy * .6 - dy * k * .4 / V.z; lt = e.timeStamp; clampV(); want(); }
      else if (P.size === 2) { const o = [...P].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(b[0] - o[0], b[1] - o[1]); V.x -= dx / 2 / V.z; V.y -= dy / 2 / V.z; zoomAt((b[0] + o[0]) / 2, (b[1] + o[1]) / 2, d0 > 8 ? d1 / d0 : 1); }
      P.set(e.pointerId, b);
    });
    const up = e => { const a = P.get(e.pointerId); if (!a) return; P.delete(e.pointerId); if (P.size) return; if (e.type === 'pointercancel') return; if (!multi && mv < 7 && e.timeStamp - t0 < 600) tapAt(...a); else if (!multi && e.timeStamp - lt < 60 && Math.hypot(vx, vy) * V.z > 2) { anim = {t: 0, d: 1, v: [vx, vy]}; want(); } };
    cv.addEventListener('touchend', e => e.preventDefault(), {passive: false}); // or the tap also lands on a button that just appeared there
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); anim = null; zoomAt(...at(e), Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 16 : 1))) * .004)); }, {passive: false});
  }
  function size() { if (!root_()) return; const r = map.getBoundingClientRect(), D = Math.min(2, devicePixelRatio || 1); if (r.width < 2 || r.height < 2) return; vw = r.width; vh = r.height; const w = Math.round(vw * D), h = Math.round(vh * D); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } clampV(); draw(); }

  // ---- strip on top and card at the bottom
  function paintTop(force) {
    const N = slots(), K = S.era < 8 ? coreOf(S.era) : [], kd = K.filter(n => has(n.id)).length, bk = typeof brainOk !== 'undefined' && brainOk(), k = bk + '|' + kd + '|' + S.era + '|' + N + '|' + S.labs.map(l => l.id + l.end).join() + '|' + S.rq.join(); if (k !== topK || force) {
      topK = k; let h = K.length ? `<button class="tr-lab era" data-a="trStep"><b>${ERAS[S.era + 1].n}</b><span data-tre></span><i><u></u></i></button>` : ''; if (bk) h += `<button class="tr-lab spark" data-a="brain"><b>Brainstorm</b><span>Play for RP</span></button>`; const sx = top_.scrollLeft;
      S.labs.forEach(l => { h += `<button class="tr-lab" data-a="trGo:${l.id}"><b>${esc(by[l.id].n)}</b><span data-trt="${l.id}"></span><i><u data-trb="${l.id}"></u></i></button>`; });
      for (let i = S.labs.length; i < N; i++) h += `<button class="tr-lab idle" data-a="trCheap"><b>Lab ${i + 1} is free</b><span>Tap to find a project</span></button>`;
      if (S.rq.length) h += `<div class="tr-q"><small>Queue, ${S.rq.length} of ${QMAX}</small><div>${S.rq.map((id, i) => `<button data-a="trGo:${id}"><b>${i + 1}</b>${esc(by[id].n)}</button>`).join('')}</div></div>`;
      top_.innerHTML = h; top_.scrollLeft = sx;
    }
    // the bar counts finished projects, and shows how far you have saved for the next one
    const E = top_.querySelector('[data-tre]'); if (E) { const st = step(), c = st && available(st) && !inLab(st.id) ? cost(st).rp : 0, td = tech(S.era), tg = goal(S.era), sv = c > S.rp && !!st.core, t = td < tg && !sv ? `${kd} of ${K.length} main, ${td} of ${tg} tech` : sv ? `Saving, ${fmt(S.rp)} of ${fmt(c)} RP` : `Next era, ${kd} of ${K.length} done`; if (E.textContent !== t) E.textContent = t; E.parentNode.querySelector('u').style.width = (sv ? S.rp / c : (kd + Math.min(td, tg)) / (K.length + tg)) * 100 + '%'; }
    S.labs.forEach(l => { const t = top_.querySelector(`[data-trt="${l.id}"]`), b = top_.querySelector(`[data-trb="${l.id}"]`); if (t) { const s = dur(Math.ceil(left(l))) + ' left'; if (t.textContent !== s) t.textContent = s; b.style.width = Math.min(100, (now() - l.st) / Math.max(1, l.end - l.st) * 100) + '%'; } });
  }
  function paintCard(force) {
    const n = by[sel]; if (!n) { if (cardK) { card.hidden = true; map.classList.remove('open'); cardK = ''; cardH = 0; } return; }
    const s = state(n), l = inLab(sel), c = cost(n), sc = l ? speedCost(left(l)) : 0, free = S.labs.length < slots(), q = queueable(n), full = S.rq.length >= QMAX, k = [sel, s, sc, l && S.rare >= sc, free, q, full, afford(n), n.req.map(r => state(by[r])).join(''), n.next ? tech(n.e) : 0].join();
    if (k !== cardK || force) {
      const same = cardK.split(',')[0] === sel, y = card.scrollTop; cardK = k; const need = (eraOk(n) || n.req.includes('key' + (n.e - 1)) ? [] : ['key' + (n.e - 1)]).concat(n.req), tm = n.next ? Math.max(0, goal(n.e) - tech(n.e)) : 0, miss = need.filter(r => !has(r)).length + tm;
      const lackRp = Math.ceil(c.rp - S.rp), lackB = c.bolts - S.rare, lack = lackRp > 0 && lackB > 0 ? `${fmt(lackRp)} more research and ${fmt(lackB)} more gems` : lackRp > 0 ? `${fmt(lackRp)} more research` : `${fmt(lackB)} more gems`;
      let btn = '';
      if (s === 'done') btn = `<div class="tr-ok">${ico('check')}Researched</div>${n.p || n.ex ? `<button class="btn big go" data-a="useit:${n.id}">Use it in a design</button>` : ''}`;
      else if (s === 'lab') btn = `<div class="tr-prog"><span data-trt="1"></span><i><u data-trb="1"></u></i></div><div class="tr-btns"><button class="btn" data-a="trCancel:${n.id}">Cancel</button><button class="btn big ${S.rare >= sc ? 'go' : 'no'}" data-a="trFast:${n.id}">${sc ? `Speed up for ${sc} ${ico('bolts')}` : 'Finish free'}</button></div>`;
      else if (s === 'queue') btn = `<div class="tr-btns"><span>Number ${S.rq.indexOf(n.id) + 1} in the queue. It is paid for and starts ${tm ? 'when your device tech is far enough' : 'by itself'}.</span><button class="btn" data-a="trCancel:${n.id}">Remove</button></div>`;
      else if (!q) btn = `<button class="btn big no" data-a="trMiss:${n.id}">Locked, ${miss} more to research first</button>`;
      else if (!afford(n)) btn = `<button class="btn big no" data-a="trStart:${n.id}">You need ${lack}</button>`;
      else if (s === 'go' && free) btn = `<button class="btn big go" data-a="trStart:${n.id}">Start research</button>`;
      else btn = `<button class="btn big ${full ? 'no' : 'go'}" data-a="trStart:${n.id}">${full ? 'The queue is full' : 'Add to queue'}</button>`;
      card.innerHTML = `<div class="tr-head"><span class="tr-pic" style="background:${ERAS[n.e].mat}">${ico(n.ic)}</span><div><small>${n.core || n.next ? '' : (VM[tab][sel] || n).ln + ', '}${ERAS[n.e].n}${s === 'done' ? '' : n.core ? n.next ? '' : '. <b>Needed for the next era</b>' : isTech(n) && n.e === S.era && tech(n.e) < goal(n.e) ? '. <b>Counts for the next era</b>' : '. Optional'}</small><h3>${esc(n.n)}</h3></div><button data-a="trClose" aria-label="Close">${ico('x')}</button></div><p>${esc(n.d)}</p>
      <ul>${words(n).map(([i, t]) => `<li>${ico(i)}<span>${esc(t)}</span></li>`).join('')}</ul>
      ${s !== 'done' && need.length ? `<div class="tr-need"><small>Needs</small>${need.map(r => { const t = state(by[r]); return `<button data-a="trGo:${r}" class="${t === 'done' ? 'on' : ''}">${ico(t === 'done' ? 'check' : t === 'lab' || t === 'queue' ? 'clock' : 'lock')}${esc(by[r].n)}</button>`; }).join('')}${n.next ? `<button data-a="trTech" class="${tm ? '' : 'on'}">${ico(tm ? 'lock' : 'check')}Device tech, ${Math.min(goal(n.e), tech(n.e))} of ${goal(n.e)}</button>` : ''}</div>` : ''}
      <div class="tr-act">${s === 'done' || s === 'lab' ? '' : `<div class="tr-cost"><span class="${S.rp < c.rp && s !== 'queue' ? 'warn' : ''}">${ico('rp')}${fmt(c.rp)} research</span>${c.bolts ? `<span class="${S.rare < c.bolts && s !== 'queue' ? 'warn' : ''}">${ico('bolts')}${c.bolts} gems</span>` : ''}<span>${ico('clock')}${dur(Math.ceil(time(n))).replace(/ 0[ms]$/, '')}</span></div>`}${btn}</div>`;
      card.hidden = false; map.classList.add('open'); card.scrollTop = same ? y : 0; cardH = card.offsetHeight;
      if (n.m) Bench.want(n.m[0], {}, u => { const p = card.querySelector('.tr-pic'); if (sel === n.id && p) p.innerHTML = `<img src="${u}" alt="">`; });
    }
    if (l) { const t = card.querySelector('[data-trt]'), b = card.querySelector('[data-trb]'); if (t) { t.textContent = dur(Math.ceil(left(l))) + ' left'; b.style.width = Math.min(100, (now() - l.st) / Math.max(1, l.end - l.st) * 100) + '%'; } }
  }
  const open = () => ['main', ...DEVS.filter(d => d.k === 'phone' || S.res[d.k + d.a]).map(d => d.k), 'soft', 'co'], ready = k => S.labs.length < slots() && VW[k].some(n => n.e <= S.era + 1 && available(n) && afford(n));
  const sign = () => { let s = S.era + '|' + open().length + '|'; for (const n of nodes) if (n.e <= S.era + 1 && available(n)) s += n.id + (afford(n) ? 1 : 0); return s; };
  // the row of sections. A new one appears for every kind of device you learn to make
  function paintTabs() { const b = document.querySelector('.tr-tabs'); if (!b) return; b.parentNode.dataset.tree = tab; const h = open().map(k => `<button data-a="trTab:${k}" aria-pressed="${k === tab}">${ico(TI[k] || k)}${TNM(k)}${k !== tab && ready(k) ? '<i></i>' : ''}</button>`).join(''); if (b._h !== h) { const x = b.scrollLeft; b.innerHTML = b._h = h; b._h = h; b.scrollLeft = x; } const g = document.querySelector('.tr-go [data-a=trCheap] span'), w = tab === 'main' && S.era < 8 ? 'Next step' : 'Cheapest'; if (g && g.textContent !== w) g.textContent = w; }
  const VS = {}; function go(k, e) { if (!GEO[k] || k === tab) return; VS[tab] = [V.x, V.y, V.z]; useGeo(k); sel = null; anim = null; beforeAll = null; if (VS[k] && !e) [V.x, V.y, V.z] = VS[k]; else { V.z = Z0(); [V.x, V.y] = home_(e || S.era); } clampV(); if (root_()) { paintCard(); paintTabs(); const a = document.querySelector('.tr-tabs [aria-pressed=true]'); if (a) a.scrollIntoView({inline: 'center', block: 'nearest'}); want(); } }
  function repaint() { if (!root_()) return; if (!open().includes(tab)) go('main'); paintTop(); paintTabs(); paintCard(); sig = sign(); if (V.era !== S.era) { const up = S.era > V.era; V.era = S.era; if (up) { sel = null; paintCard(); to(...home_(S.era), Z0()); } } want(); }
  let beat = 0;
  function loop() { if (!root_()) return unmount(); tick(); if (!root_()) return; paintTop(); paintCard(); if (S.labs.length) want(); if (++beat % 4 === 0) { const s = sign(); if (s !== sig) { sig = s; paintTabs(); want(); } } }

  const html = () => `<div class="tr"><div class="tr-top"></div><div class="tr-tabs"></div><div class="tr-map"><canvas aria-label="Research tree. Drag to move, pinch to zoom, tap a node to open it."></canvas><div class="tr-go"><button data-a="trEra">${ico('eye')}This era</button><button data-a="trCheap">${ico('rp')}<span>Cheapest</span></button><button data-a="trAll">${ico('regions')}Overview</button></div><div class="tr-card" hidden></div></div></div>`;
  function mount() {
    unmount(); const r = document.querySelector('.tr'); if (!r) return; map = r.querySelector('.tr-map'); top_ = r.querySelector('.tr-top'); card = r.querySelector('.tr-card'); cv = r.querySelector('canvas'); c2 = cv.getContext('2d'); c2.font = '600 14px ' + FONT; topK = cardK = ''; cardH = 0; if (sel && !by[sel]) sel = null; tick(); if (!open().includes(tab)) { useGeo('main'); V.set = false; sel = null; }
    paintTop(); paintTabs(); const b = map.getBoundingClientRect(); vw = b.width || 360; vh = b.height || 400; if (!V.set || S.era < V.era) { V.set = true; V.era = S.era; V.z = Z0(); [V.x, V.y] = home_(S.era); sel = null; } paintCard(); sig = sign(); hook(); size(); if (V.era !== S.era) repaint();
    if (window.ResizeObserver) { ro = new ResizeObserver(size); ro.observe(map); } else addEventListener('resize', size); iv = setInterval(loop, 250);
    if (document.fonts && document.fonts.load) document.fonts.load('600 14px "Saira Semi Condensed"').then(() => { for (const k in WRAP) delete WRAP[k]; want(); }, () => {});
  }
  function unmount() { clearInterval(iv); iv = 0; if (raf) cancelAnimationFrame(raf); raf = 0; anim = null; if (ro) ro.disconnect(); ro = null; removeEventListener('resize', size); cv = null; }
  const jump = n => pick(n && n.id || n, 1); // from other screens, after the tab is open
  return {jump, go, open, step, techStep, tech, goal, isTech, coreOf, views: VW, tiles, get tab() { return tab; }, nodes, by, edges, hits, V, W, H, slots, has, sum, flag, dirty, available, queueable, afford, cost, time, start, cancel, tick, speedCost, finishNow, cheapest, badge, words, html, mount, unmount, repaint, pick, focus, state, get sel() { return sel; },
    era() { sel = null; paintCard(); to(...home_(S.era), Z0()); }, all() { if (V.z > .4) { beforeAll = [V.x, V.y, V.z]; const z = (vh - RUL - 74) / WH; sel = null; paintCard(); to((Math.min(E1, S.era) - E0) * EW - LEG / z, -(RUL + 4) / z, z); } else if (beforeAll) { to(...beforeAll); beforeAll = null; } else to(...home_(S.era), Z0()); }};
})();

// Button handlers. The game merges these into A.
const TreeA = {
  trTab: k => { Tree.go(k); Snd.tick(); }, trGo: id => Tree.pick(id, 1), trClose: () => Tree.pick(null), trEra: () => Tree.era(), trAll: () => Tree.all(),
  trTech() { const n = Tree.techStep(); if (n) Tree.pick(n.id, 1); else Tree.go('phone', S.era); },
  trStep() { const n = Tree.step(); if (n) Tree.pick(n.id, 1); }, trCheap() { const st = Tree.tab === 'main' && S.era < 8 && Tree.step(), n = st && Tree.available(st) ? st : Tree.cheapest(); if (n) Tree.pick(n.id, 1); else UI.toast(S.labs.length || S.rq.length ? 'Everything you can reach is already on its way' : 'Nothing left to research here'); },
  trMiss(id) { const n = Tree.by[id], r = n.req.find(i => !Tree.has(i) && !Tree.queueable(Tree.by[i]) || Tree.queueable(Tree.by[i])); if (!r && n.next && n.e === S.era && !n.req.some(i => !Tree.has(i))) return TreeA.trTech(); Tree.pick(r || 'key' + (n.e - 1), 1); },
  trStart(id) { const r = Tree.start(id); if (!r) { Snd.bad(); const n = Tree.by[id]; UI.toast(Tree.afford(n) ? 'The queue is full' : S.rp < Tree.cost(n).rp ? 'Not enough research points yet' : 'Not enough gems. Orders and repairs give you some.'); } else { r === 'lab' ? Snd.good(1) : Snd.tick(); buzz(12); } Tree.repaint(); },
  trCancel(id) { if (Tree.cancel(id)) { Snd.tick(); UI.toast('Stopped. You got everything back.'); } Tree.repaint(); },
  trFast(id) { if (!Tree.finishNow(id)) { Snd.bad(); UI.toast('Not enough gems. Orders and repairs give you some.'); } Tree.repaint(); }
};
