// Usage: npm run hash -w server -- "MyPassword1"  -> prints a bcrypt hash (cost 12) for seeding.
import bcrypt from 'bcrypt';

const pwd = process.argv[2];
if (!pwd) {
  console.error('Usage: npm run hash -w server -- "MyPassword1"');
  process.exit(1);
}
console.log(bcrypt.hashSync(pwd, 12));
