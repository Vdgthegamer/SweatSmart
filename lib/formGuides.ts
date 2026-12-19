import { expandedGuides } from './expandedGuides.ts'

// Each guide covers setup, movement and a specific form check.
const guides: Record<string, readonly [string, string, string]> = {
  ...expandedGuides,
  'bench press': [
    'Use a spotter or safety arms. Lie with your eyes under the bar, feet planted and shoulder blades drawn together.',
    'Unrack over your shoulders. Lower to your mid-chest, then press up and slightly back over your shoulders.',
    'Keep your wrists over your elbows at the bottom. Avoid bouncing the bar off your chest.',
  ],
  'dumbbell bench press': [
    'Lie on a flat bench with a dumbbell over each shoulder, feet flat and shoulder blades stable.',
    'Lower the weights beside your chest with elbows angled slightly toward your sides. Press them back up together.',
    'Keep both forearms upright and stop the descent before your shoulders roll forward.',
  ],
  'incline dumbbell press': [
    'Set a low incline of about 15–30 degrees. Plant your feet and hold the bells above your upper chest.',
    'Lower the bells either side of your upper chest, then press up until your arms are nearly straight.',
    'Keep your hips on the bench and your shoulders away from your ears.',
  ],
  'push-up': [
    'Start in a high plank with hands slightly wider than your shoulders. Use a raised surface for an easier version.',
    'Bend your elbows to lower your chest between your hands. Push the floor away until your arms straighten.',
    'Keep your head, hips and heels moving together. Avoid letting your lower back sag.',
  ],
  'chest fly': [
    'Set the cable handles near chest height. Step forward into a staggered stance with soft elbows.',
    'Sweep your arms forward in a hugging motion until your hands meet. Open slowly to a comfortable stretch.',
    'Keep the bend in your elbows nearly constant throughout the arc.',
  ],
  dip: [
    'Support yourself on parallel bars with arms straight and shoulders steady. Use assistance if needed.',
    'Bend your elbows back and lower only as far as your shoulders feel comfortable. Press down through the bars to rise.',
    'Keep your torso fairly upright and avoid sinking into a deep shoulder stretch.',
  ],
  'overhead press': [
    'Stand with the bar at your front shoulders, hands just outside shoulder width and elbows slightly forward.',
    'Move your chin back slightly and press close to your face. Finish over the middle of your feet, then lower slowly.',
    'Brace your abdomen and squeeze your glutes to avoid arching your lower back.',
  ],
  'lateral raise': [
    'Stand with light dumbbells at your sides, elbows slightly bent and arms just forward of your torso.',
    'Raise both arms out to around shoulder height and lower with control.',
    'Keep your neck relaxed. Reduce the weight if you need to swing your torso.',
  ],
  'triceps pushdown': [
    'Grip a straight bar on a high cable with palms down, elbows close to your ribs and forearms bent.',
    'Straighten your elbows to move the handle toward your thighs. Let it rise slowly.',
    'Keep your upper arms still so your elbows do the work.',
  ],
  'pull-up': [
    'Use an overhand grip just outside shoulder width. Start from a controlled hang with a braced torso.',
    'Draw your elbows toward your ribs until your chin clears the bar. Lower steadily to long arms.',
    'Avoid kicking or craning your neck. Use an assisted machine if needed.',
  ],
  'chin-up': [
    'Grip the bar with palms facing you, hands about shoulder width apart. Start in a steady hang.',
    'Drive your elbows down and pull your chest toward the bar. Pause briefly before lowering slowly.',
    'Keep your legs quiet and your wrists in line with your forearms.',
  ],
  'lat pulldown': [
    'Secure the thigh pad and take a shoulder-width overhand grip. Sit tall with a small backward lean.',
    'Pull the bar toward your upper chest by bringing your elbows down. Return until your arms extend.',
    'Keep the bar in front of your head and avoid rocking backward.',
  ],
  'bent-over row': [
    'Hold the bar just outside your knees. Hinge at your hips, soften your knees and brace your torso.',
    'Pull toward your lower ribs, pause, then lower until your arms straighten.',
    'Maintain the same torso angle. Avoid jerking upright to start the pull.',
  ],
  'seated row': [
    'Place your feet on the supports, soften your knees and sit tall with your arms extended.',
    'Pull the handle toward your lower ribs. Let your arms reach forward under control.',
    'Let your shoulder blades glide while keeping your lower back steady.',
  ],
  'face pull': [
    'Set a rope attachment near face height. Step back until the cable is taut and brace your torso.',
    'Pull the rope toward your face, separating the ends toward your temples. Return slowly.',
    'Use a light load that lets you keep your neck relaxed and ribs down.',
  ],
  'biceps curl': [
    'Stand tall with a dumbbell in each hand, palms facing forward and elbows beside your torso.',
    'Bend your elbows to bring the bells toward your shoulders. Lower until your arms are nearly straight.',
    'Keep your wrists neutral and avoid swinging your hips.',
  ],
  'hammer curl': [
    'Hold the dumbbells beside your thighs with your palms facing each other.',
    'Curl the bells upward, keeping your thumbs pointing up. Lower slowly along the same path.',
    'Keep your elbows close to your ribs and avoid rotating your wrists.',
  ],
  shrug: [
    'Stand tall with a dumbbell in each hand, arms long and head neutral.',
    'Lift your shoulders straight toward your ears, pause, then lower them slowly.',
    'Avoid rolling your shoulders or bending your elbows to lift the weight.',
  ],
  deadlift: [
    'Stand with the bar over midfoot. Hinge and bend your knees to grip outside your legs. Brace and take the slack out of the bar.',
    'Push through the floor, keeping the bar close. Stand tall, then hinge back and bend your knees as the bar passes them.',
    'Keep your spine steady and finish upright without leaning back.',
  ],
  'back squat': [
    'Set rack safeties just below your squat depth. Rest the bar on your upper back, clear of your neck, and brace.',
    'Bend at the hips and knees to sit between your feet. Drive through your whole foot to stand.',
    'Track your knees in line with your toes. Use a depth where your heels stay down.',
  ],
  'bodyweight squat': [
    'Stand with feet roughly shoulder width apart and toes turned slightly out. Reach your arms forward for balance.',
    'Bend your hips and knees together. Lower as far as you can control, then stand tall.',
    'Keep your weight spread across your heels and the balls of your feet.',
  ],
  'goblet squat': [
    'Hold one dumbbell vertically close to your chest. Set your feet comfortably apart and brace.',
    'Sit down between your hips with elbows pointing down. Push through your feet to rise.',
    'Keep the weight close to your chest and your knees tracking over your toes.',
  ],
  'romanian deadlift': [
    'Start standing with the bar against your thighs, knees slightly bent and torso braced.',
    'Push your hips back as the bar slides down your legs. When you feel a hamstring stretch, drive your hips forward to stand.',
    'Keep the knee bend nearly constant. End the descent before your back starts to round.',
  ],
  'leg press': [
    'Adjust the seat and safety stops. Plant your feet around shoulder width on the platform with your back supported.',
    'Release the locks as directed on the machine. Lower the platform slowly, then press through both feet.',
    'Stop before your pelvis rolls off the pad. Avoid snapping your knees straight.',
  ],
  'walking lunge': [
    'Stand tall with dumbbells at your sides. Allow enough space to step forward safely.',
    'Step forward and lower your back knee toward the floor. Push through the front foot and step through with the other leg.',
    'Keep your feet on separate tracks for balance and your front knee aligned with your toes.',
  ],
  'hip thrust': [
    'Anchor a stable bench behind your shoulder blades and center a padded bar across your hips. Plant both feet.',
    'Press through your feet and lift your hips until your shoulders, hips and knees line up. Lower smoothly.',
    'Keep your ribs down and finish by squeezing your glutes without arching your back.',
  ],
  'leg extension': [
    'Align your knee with the machine pivot. Position the roller just above your ankles and sit back against the pad.',
    'Straighten your knees smoothly, pause near the top, then lower under control.',
    'Keep your hips against the seat and avoid kicking the pad upward.',
  ],
  'leg curl': [
    'Lie face down, line your knees up with the machine pivot and place the roller above the backs of your heels.',
    'Bend your knees to draw your heels toward your hips. Return slowly to the starting position.',
    'Keep your hips against the support and avoid swinging the load.',
  ],
  'calf raise': [
    'Stand under the shoulder pads and place the balls of your feet on the platform with heels free.',
    'Rise onto your toes, pause, then lower your heels through a comfortable stretch.',
    'Move at the ankles without bouncing or rolling onto the outer edges of your feet.',
  ],
  crunch: [
    'Lie on your back with knees bent, feet flat and arms crossed over your chest.',
    'Exhale and curl your ribs toward your pelvis until your shoulder blades lift. Lower slowly.',
    'Keep your neck relaxed and your lower back supported throughout the short movement.',
  ],
  'hanging leg raise': [
    'Hang from a secure bar with your shoulders engaged. Start with bent knees if needed.',
    'Raise your legs and curl your pelvis toward your ribs. Lower slowly until your body is still.',
    'Pause between reps to prevent swinging. Shorten the range if your lower back arches.',
  ],
  'russian twist': [
    'Sit with your knees bent and heels grounded. Lean back slightly with a tall spine and hands together.',
    'Rotate your upper torso to one side, return through center and turn to the other side.',
    'Keep your hips steady and follow your hands with your chest through a comfortable range.',
  ],
}

export function formGuide(name: string) {
  const key = name.trim().toLowerCase()
  return Object.hasOwn(guides, key) ? guides[key] : undefined
}
