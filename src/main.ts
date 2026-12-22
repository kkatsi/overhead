if (import.meta.env.DEV) {
  const secure = document.createElement('p')
  secure.textContent = `isSecureContext: ${window.isSecureContext}`
  document.body.append(secure)
}
