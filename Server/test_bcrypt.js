const bcrypt = require("bcryptjs");

async function test() {
  const p1 = await bcrypt.hash("abcd", 10);
  
  const salt = await bcrypt.genSalt(10);
  const p2 = await bcrypt.hash("abcd", salt);

  console.log("p1", p1);
  console.log("p2", p2);

  const match1 = await bcrypt.compare("abcd", p1);
  const match2 = await bcrypt.compare("abcd", p2);

  console.log("match1", match1);
  console.log("match2", match2);
}

test();
