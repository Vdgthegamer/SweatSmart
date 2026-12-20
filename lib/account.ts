export const confirmation = 'DELETE'
export const completionKey = (id: string) => 'sweatsmart.setup.' + id
export const pendingKey = (id: string) => 'sweatsmart.pendingNotifications.' + id

// A failed RPC must never be treated as a successful delete. Once it succeeds,
// a device cleanup failure must not prompt a second destructive request.
export async function deleteAccount(text: string, actions: {
  remove: (value: string) => Promise<void>
  signOut: () => Promise<void>
  clear: () => Promise<void>
}) {
  if (text !== confirmation) throw new Error('Confirmation required')
  await actions.remove(text)
  try {
    await actions.signOut()
  } finally {
    await actions.clear()
  }
}
