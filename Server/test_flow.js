const axios = require('axios');

async function testLogin() {
  try {
    // 1. Sign up new user
    const r1 = await axios.post('http://localhost:8000/api/auth/signup', {
      username: 'temp_user_xyz',
      email: 'temp@awaaz.ai',
      password: 'mypassword123',
    });
    console.log("Signup success:", r1.data);

    // 2. Login
    const r2 = await axios.post('http://localhost:8000/api/auth/login', {
      username: 'temp_user_xyz',
      password: 'mypassword123',
    });
    console.log("Login success:", r2.data);
  } catch (err) {
    if (err.response) {
      console.error("Fail:", err.response.data);
    } else {
      console.error(err);
    }
  }
}

testLogin();
