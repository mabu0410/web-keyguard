import {
  AtSign,
  CornerDownRight,
  LockKeyhole,
  ShieldCheck,
  SmilePlus,
  Sparkles,
  UserRound
} from "lucide-react";

export const LoginPage = (): JSX.Element => {
  return (
    <div className="login-page">
      <div className="login-checker" />
      <div className="login-wrap">
        <section className="login-left-panel">
          <div className="login-title-row">
            <ShieldCheck size={30} className="login-title-icon" />
            <h1>Hi There!</h1>
          </div>
          <p className="login-left-subtitle">Already have an account?</p>
          <p className="login-left-text">Click on Emoji</p>
          <div className="login-left-arrow">
            <CornerDownRight size={42} strokeWidth={2.3} />
          </div>
          <div className="login-emoji" aria-label="emoji">
            <SmilePlus size={30} />
          </div>
        </section>

        <section className="login-right-stack">
          <div className="login-right-shadow" />
          <form className="login-form-card" onSubmit={(event) => event.preventDefault()}>
            <h2>
              <Sparkles size={28} className="login-signup-icon" />
              Sign Up
            </h2>

            <label className="login-input-group">
              <UserRound size={18} />
              <input type="text" placeholder="Username" />
            </label>

            <label className="login-input-group">
              <AtSign size={18} />
              <input type="email" placeholder="Email" />
            </label>

            <label className="login-input-group">
              <LockKeyhole size={18} />
              <input type="password" placeholder="Password" />
            </label>

            <p className="login-form-note">Already have an Account?</p>
            <button type="submit">
              <Sparkles size={18} />
              SIGN UP
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
