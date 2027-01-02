// Each figure has a head, spine, arms and legs in a 180 × 130 view.
export const poses = [
['Mountain','Tadasana','Standing','Stand with feet hip-width apart.|Spread your weight evenly and soften your knees.|Let your shoulders settle and breathe steadily.','90 22;90 37 90 76;84 39 75 78;96 39 105 78;87 76 81 116;93 76 99 116'],
['Upward salute','Urdhva Hastasana','Standing','Begin in Mountain.|Inhale and lift your arms as far as comfortable.|Keep your ribs relaxed. Exhale to lower your arms.','90 33;90 48 90 80;85 48 70 10;95 48 110 10;88 80 82 116;92 80 98 116'],
['Chair','Utkatasana','Standing','Stand in front of a sturdy chair.|Send hips back as you bend your knees slightly.|Reach forward and press through both feet to stand.','106 40;97 53 73 78;97 53 139 47;73 78 105 84 93 116;93 116 108 116'],
['Tree','Vrksasana','Balance','Stand beside a wall and shift weight to one foot.|Rest the other toes on the floor or the sole against your calf, away from the knee.|Look at a still point. Keep one hand on the wall as needed.','90 25;90 40 90 76;84 40 67 60 87 50;96 40 113 60 93 50;90 76 90 116;92 76 115 88 94 100',true],
['Warrior II','Virabhadrasana II','Standing','Step wide and turn one foot out. Angle the other slightly in.|Bend the front knee toward its toes and keep the back foot grounded.|Extend arms at shoulder height and look toward the front hand.','90 30;90 45 90 78;90 46 28 46;90 46 152 46;90 78 132 80 132 116;90 78 49 116',true],
['Supported triangle','Trikonasana','Standing','Take a wide stance with one foot turned out and a chair beside it.|Keep both knees soft and reach toward the turned foot.|Rest the lower hand on the chair. Keep your gaze forward.','132 54;118 61 83 79;118 61 117 95;118 61 119 21;83 79 46 116;83 79 131 116',true],
['Low lunge','Anjaneyasana','Kneeling','From hands and knees step one foot between your hands.|Pad your back knee and rest your hands on the front thigh.|Stay tall and ease forward slightly with the front heel grounded.','86 38;86 53 85 85;86 53 118 78;85 85 124 85 124 116;85 85 60 116 24 116',true],
['Tabletop','Bharmanasana','Kneeling','Place hands under shoulders and knees under hips.|Spread fingers and press lightly into the mat.|Lengthen through your spine and look down.','140 79;125 77 68 77;125 77 125 116;68 77 68 116 31 116'],
['Cat','Marjaryasana','Kneeling','Start in Tabletop.|Exhale and gently round the spine, letting the head follow.|Inhale back to neutral. Repeat slowly.','138 88;124 78 104 66 84 66 67 78;124 78 124 116;67 78 67 116 32 116'],
['Cow','Bitilasana','Kneeling','Start in Tabletop.|Inhale and let the chest move forward as the belly softens.|Keep the neck long and exhale back to neutral.','139 68;125 78 99 86 68 77;125 78 125 116;68 77 68 116 30 116'],
['Child’s pose','Balasana','Rest','Kneel with knees comfortably apart.|Ease hips toward heels and reach arms forward.|Rest the forehead on a cushion. Come up if knees feel strained.','114 104;99 99 48 88;99 99 150 116;48 88 82 116 38 116'],
['Downward dog','Adho Mukha Svanasana','Standing','From Tabletop tuck your toes and lift your hips.|Bend the knees to keep your spine long and press hands down.|Let heels stay raised if needed. Lower to hands and knees.','128 94;122 80 80 42;122 80 155 116;80 42 59 77 31 116'],
['Sphinx','Salamba Bhujangasana','Floor','Lie face down and place elbows under or just ahead of shoulders.|Press forearms down and gently lift your chest.|Keep hips grounded and look forward and down.','126 60;120 74 86 109;120 74 119 116 152 116;86 109 26 116'],
['Baby cobra','Bhujangasana','Floor','Lie face down with palms beside your ribs.|Keep elbows close and lightly lift your chest on an inhale.|Use little pressure through your hands. Exhale and lower.','141 73;127 82 81 111;127 82 103 94 121 116;81 111 27 116'],
['Bridge','Setu Bandhasana','Floor','Lie on your back with knees bent and feet hip-width apart.|Press through feet and raise hips a little, keeping the head still.|Keep weight on shoulders and feet. Slowly roll down.','31 108;47 112 97 83;47 112 99 116;97 83 130 74 140 116'],
['Knees to chest','Apanasana','Floor','Lie on your back with knees bent.|Bring knees toward the chest and hold behind the thighs.|Keep shoulders relaxed. Release one foot at a time.','33 107;49 113 105 113;49 113 64 85 91 80;105 113 80 75 119 76'],
['Reclined butterfly','Supta Baddha Konasana','Rest','Lie back with both feet on the floor.|Bring soles together and let knees open onto cushions.|Breathe gently and use your hands to guide knees together.','90 23;90 38 90 80;85 40 48 68;95 40 132 68;90 80 54 96 88 116;90 80 126 96 92 116'],
['Resting pose','Savasana','Rest','Lie on your back with a cushion under your knees if helpful.|Let legs relax and hands open, palms facing up.|Breathe naturally. Roll onto one side before sitting up.','23 106;39 111 93 111;39 111 85 117;93 111 154 116'],
['Easy seat','Sukhasana','Seated','Sit on a folded blanket with shins crossed loosely.|Rest your hands on your thighs and lengthen the spine.|Relax the jaw and notice each breath.','90 39;90 54 90 102;85 55 59 96;95 55 121 96;90 102 51 101 105 116;90 102 129 101 75 116'],
['Butterfly','Baddha Konasana','Seated','Sit upright and bring the soles of your feet together.|Hold your ankles and support your knees with cushions.|Stay upright and let gravity guide the legs without pressing down.','90 34;90 49 90 98;84 50 71 81 85 111;96 50 109 81 95 111;90 98 43 88 87 116;90 98 137 88 93 116'],
['Staff','Dandasana','Seated','Sit on a folded blanket and extend both legs.|Bend knees a little if your back rounds.|Rest hands beside hips and lengthen up through the crown.','64 44;64 59 64 112;64 59 53 116;64 112 145 114 146 101'],
['Seated fold','Paschimottanasana','Seated','Start in Staff with softly bent knees.|Tip forward from the hips and rest hands on thighs or shins.|Stop at a light stretch and slowly return upright.','115 70;101 78 61 112;101 78 141 101;61 112 102 101 142 116'],
['Seated side bend','Parsva Sukhasana','Seated','Sit cross-legged or on a stable chair.|Support one hand beside you and lift the other arm.|Lean gently toward your supporting hand. Keep both hips down.','111 43;103 56 88 102;103 56 142 113;103 56 91 26 129 14;88 102 50 102 105 116;88 102 126 102 74 116',true],
['Sunbird','Dandayamana Bharmanasana','Balance','Begin in Tabletop and slide one leg back with toes down.|Reach the opposite arm forward and keep your hips level.|If steady lift the extended foot. Lower slowly to reset.','139 78;124 76 70 76;124 76 124 116;124 76 166 71;70 76 70 116 38 116;70 76 13 73',true]
]
export const flows=[
 ['Morning stretch',30,[0,1,0,7,8,9,10,18,22]],
 ['Desk break',30,[18,22,18,0,1]],
 ['Standing strength',30,[0,1,2,0,4,5,3,0,1]],
 ['Gentle wind-down',45,[18,19,16,15,17,17]],
 ['Mat foundations',30,[7,8,9,8,9,10,12,10]],
 ['Balance practice',30,[0,3,0,7,23,10,18]],
 ['After the gym',30,[7,6,10,20,21,15,17]],
 ['Slow full body',45,[0,1,2,4,5,7,8,9,10,12,10,14,15,17]]
]
export function steps(ids){
 return ids.flatMap(i=>poses[i][5]?[[i,'Right'],[i,'Left']]:[[i,'']])
}
