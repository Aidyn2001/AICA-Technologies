export function getCurrentUser() {
  const user = localStorage.getItem('aica_user')

  if (!user) {
    return null
  }

  try {
    return JSON.parse(user)
  } catch (error) {
    console.error(
      'Unable to read AICA user session:',
      error
    )

    localStorage.removeItem('aica_user')

    return null
  }
}


export function isAuthenticated() {
  return getCurrentUser() !== null
}


export function logout() {
  localStorage.removeItem('aica_user')
}
