import ActionButton from '../../components/ActionButton';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth';
import { loginAdmin } from '../../services/authService';
import logo from '../../assets/logos/PrivateJob Logo.png';
import loginIcon from '../../assets/images/login-icon.webp';
import loginBg from '../../assets/images/login-bg.webp';
import loginHeading from '../../assets/images/login-heading.webp';

const schema = z.object({
  username: z.string().min(1, 'Enter your username'),
  password: z.string().min(1, 'Enter your password'),
});

export default function LoginPage() {
  const { login } = useAuth();
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const { user } = await loginAdmin(values);
      login(user);
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const input = (name, label, type, Icon, autoComplete, extra) => (
    <label className="block text-sm font-semibold text-neutral-800">{label}
      <div className="relative mt-1.5">
        <Icon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <input
          {...register(name)}
          type={type}
          autoComplete={autoComplete}
          placeholder={`Enter your ${name}`}
          className="h-11 w-full rounded-lg border border-neutral-300 bg-white pl-10 pr-10 text-sm font-normal transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 sm:h-12"
        />
        {extra}
      </div>
      {errors[name]?.message && <span className="mt-1 block text-xs font-normal text-danger">{errors[name]?.message}</span>}
    </label>
  );

  return (
    <div className="relative grid min-h-dvh bg-white lg:grid-cols-[52%_48%]">
      <section className="hidden flex-col items-center justify-center gap-6 bg-cover bg-center p-8 lg:flex xl:p-12" style={{ backgroundImage: `url(${loginBg})` }}>
        <img src={loginHeading} alt="Find talent. Manage hiring." className="max-h-[22vh] w-full max-w-md object-contain drop-shadow-xl xl:max-w-lg" />
        <img src={loginIcon} alt="PrivateJob" className="max-h-[48vh] w-full max-w-sm object-contain drop-shadow-2xl xl:max-w-md" />
      </section>
      <div className="flex min-h-dvh flex-col items-center justify-between bg-gradient-to-br from-[#fdf7f8] via-white to-[#fffaf0] px-4 py-6 sm:p-8 lg:min-h-0 lg:p-10">
        <div className="hidden lg:block" />
        <form onSubmit={handleSubmit(onSubmit)} className="my-auto w-full max-w-md overflow-hidden rounded-2xl border border-line/80 bg-white shadow-[0_20px_50px_-12px_rgba(128,0,32,0.12)]">
          <div className="h-1.5 w-full bg-gradient-to-r from-primary via-[#b3002d] to-accent" />
          <div className="space-y-4 p-5 sm:space-y-5 sm:p-8">
            <img src={logo} alt="PrivateJob" className="mx-auto w-36 object-contain sm:w-44" />
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
                <ShieldCheck size={14} /> Admin Portal
              </span>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">Welcome Back</h1>
              <p className="mt-1 text-sm font-medium text-muted">Sign in to manage jobs, users &amp; subscriptions.</p>
            </div>
            <div className="space-y-3.5 sm:space-y-4">
              {input('username', 'Username', 'text', User, 'username')}
              {input('password', 'Password', show ? 'text' : 'password', Lock, 'current-password', (
                <button
                  type="button"
                  aria-label={show ? 'Hide password' : 'Show password'}
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-neutral-900"
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              ))}
            </div>
            <ActionButton type="submit"
              pending={submitting} label="Signing in…"
              className="btn btn-solid flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg text-[15px] font-bold shadow-md shadow-primary/25 transition hover:bg-sidebar disabled:opacity-60 sm:h-12"
            >
              Sign In <ArrowRight size={18} />
            </ActionButton>
          </div>
        </form>
        <p className="mt-4 text-center text-xs text-muted lg:mt-6">© 2026 PrivateJob. All rights reserved.</p>
      </div>
    </div>
  );
}
