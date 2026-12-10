(() => {
  const {
    BUILTIN_DEMO_ACCOUNTS,
    setSession,
    getStoredUsers,
    saveStoredUsers
  } = window.RK;

  const authForm = document.querySelector("#auth-form");
  const authStatus = document.querySelector("#auth-status");
  const authNameField = document.querySelector(".auth-name-field");
  const authConfirmField = document.querySelector(".auth-confirm-field");
  const nameInput = authForm.elements.name;
  const emailInput = authForm.elements.email;
  const passwordInput = authForm.elements.password;
  const confirmPasswordInput = authForm.elements["confirm-password"];
  const isSignUp = new URLSearchParams(window.location.search).get("mode") === "signup";

  document.querySelector("#auth-title").textContent = isSignUp ? "Buat akun RuangKarya." : "Selamat datang kembali.";
  document.querySelector("#auth-intro").textContent = isSignUp
    ? "Bergabung untuk menemukan talenta dan membagikan karya."
    : "Masuk untuk melanjutkan menjelajahi komunitas RuangKarya.";
  document.querySelector("#auth-submit").textContent = isSignUp ? "Buat Akun" : "Sign In";
  document.querySelector("#auth-switch-copy").textContent = isSignUp ? "Sudah punya akun?" : "Belum punya akun?";
  document.querySelector("#auth-switch-link").textContent = isSignUp ? "Sign In" : "Buat akun";
  document.querySelector("#auth-switch-link").href = isSignUp ? "auth.html?mode=signin" : "auth.html?mode=signup";

  authNameField.hidden = !isSignUp;
  authConfirmField.hidden = !isSignUp;
  document.querySelector(".demo-accounts").hidden = isSignUp;
  nameInput.required = isSignUp;
  confirmPasswordInput.required = isSignUp;
  passwordInput.autocomplete = isSignUp ? "new-password" : "current-password";

  authForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = emailInput.value.trim().toLocaleLowerCase("id");
    const allAccounts = [...Object.values(BUILTIN_DEMO_ACCOUNTS), ...getStoredUsers()];

    if (isSignUp) {
      const fullName = nameInput.value.trim();
      if (!fullName) {
        authStatus.textContent = "Mohon isi nama lengkap.";
        nameInput.focus();
        return;
      }
      if (passwordInput.value !== confirmPasswordInput.value) {
        authStatus.textContent = "Kata sandi dan konfirmasi kata sandi belum sama.";
        confirmPasswordInput.focus();
        return;
      }
      if (allAccounts.some((acc) => acc.email === email)) {
        authStatus.textContent = "Email sudah terdaftar. Silakan Sign In atau gunakan email lain.";
        emailInput.focus();
        return;
      }

      const newUser = {
        name: fullName,
        email,
        password: passwordInput.value,
        role: "user"
      };
      const storedUsers = getStoredUsers();
      storedUsers.push(newUser);
      if (!saveStoredUsers(storedUsers)) {
        authStatus.textContent = "Tidak dapat menyimpan akun ke browser ini.";
        return;
      }
      setSession(newUser);
      window.location.href = "index.html";
      return;
    }

    const account = allAccounts.find((item) => item.email === email && item.password === passwordInput.value);
    if (!account) {
      authStatus.textContent = "Email atau kata sandi tidak cocok.";
      return;
    }

    setSession(account);
    window.location.href = "index.html";
  });

  document.querySelectorAll("[data-demo-account]").forEach((button) => {
    button.addEventListener("click", () => {
      const account = BUILTIN_DEMO_ACCOUNTS[button.dataset.demoAccount];
      if (!account) return;
      emailInput.value = account.email;
      passwordInput.value = account.password;
      authStatus.textContent = `${button.querySelector("strong").textContent} dipilih. Tekan Sign In untuk masuk.`;
    });
  });

  document.querySelector("#google-button").addEventListener("click", () => {
    authStatus.textContent = "Masuk dengan Google membutuhkan server OAuth. Gunakan form email atau akun demo di bawah.";
  });
})();
