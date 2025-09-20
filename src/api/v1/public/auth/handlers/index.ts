import { signIn } from './login';
import { signUp } from './signup';
import { verifyEmailHandler } from './verifyEmail';
import { forgotPassword as forgot } from './forgot';
import { resetPassword as reset } from './resetPassword';

export default { signIn, signUp, verifyEmailHandler, forgot, reset };
