export const recoveryNotice = 'Recovery times are estimates, not medical advice.'
export const suggestionNotice = 'Weight and rep suggestions are estimates, not medical advice.'

export const legal = {
  privacy: {
    title: 'Privacy Policy',
    sections: [
      ['Your information', 'SweatSmart uses your email for sign-in. If you choose Google, Supabase receives your Google email and basic profile information. SweatSmart saves profile preferences (including any photo, username, bio, birthday, height, training preferences and featured badges), workouts, cardio, notes, goals and bodyweight entries in Supabase. Your phone also stores your session and unfinished workout.'],
      ['Your controls', 'Use Settings to manage reminders or delete your account. You can remove individual workouts and bodyweight entries from your history.'],
      ['TODO before publication', 'Replace this draft with the reviewed policy. Include the operator and contact details, effective date, purposes, providers, retention and backup periods, data rights and request process.'],
    ],
  },
  medical: {
    title: 'Not medical advice',
    sections: [
      ['Training guidance', 'SweatSmart helps you record exercise. Its suggestions and recovery estimates cannot diagnose an injury or determine whether a lift is safe for you.'],
      ['Your safety', 'Choose a load you can control. Stop if you feel pain or become unwell. Ask a qualified healthcare professional about medical concerns or returning to exercise after injury.'],
      ['TODO before publication', 'Replace this draft with a reviewed disclaimer covering the intended audience, limitations of estimates, safety guidance and contact information.'],
    ],
  },
} as const
