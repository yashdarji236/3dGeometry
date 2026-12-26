const color = (key, label, value) => ({ key, label, value, type: 'color' });

// id, name, variant, fields, [page, form, text, accent, panel], words
const LIST = [
  ['auth-portrait', 'Portrait trial signup', 'portrait', 'email,password', ['#6f7b70', '#ffffff', '#17181a', '#17181a', '#8c9c8a'],
    { brand: 'Atelier', headline: 'Start your 14-day free trial', body: 'No card required. Cancel any time.', button: 'Create account', social: 'Google, Apple', quote: 'I booked three projects in my first week here.', author: 'Priya Nair, Illustrator', quote2: 'Setting up my profile took about five minutes.' }],
  ['auth-steps', 'Three-step dark signup', 'steps', 'first,last,email,password', ['#1c1c1e', '#000000', '#ffffff', '#ffffff', '#1f6f5c'],
    { brand: 'Evergreen', headline: 'Sign up account', body: 'Enter your details to create your account.', button: 'Sign up', social: 'Google, GitHub', title: 'Get started with us', steps: 'Create your account, Set up your workspace, Complete your profile' }],
  ['auth-showcase', 'Product showcase login', 'showcase', 'email,password,remember', ['#d8d8da', '#ffffff', '#16161c', '#454285', '#2b2a8f'],
    { brand: 'PASSLY', headline: 'Log in to your account', body: 'Enter your details to continue.', button: 'Log in', social: 'Continue with Google', title: 'Selling passes has never been easier.', steps: 'Get access: sign up to start using the app, Questions? Our team replies within a day' }],
  ['auth-journey', 'Gradient journey signup', 'journey', 'phone,first,user,password', ['#232325', '#ffffff', '#141416', '#1c45d6', '#3f9cf5'],
    { brand: 'tenth', headline: 'Join us', body: '', button: 'Continue', social: 'Sign up with Google', badge: 'Join us to build', title: 'Start your journey', steps: 'Register your account, Set up your profile, Verify your identity' }],
  ['auth-glass', 'Aurora glass card', 'glass', 'email,password,remember', ['#090418', '#ffffff14', '#ffffff', '#a78bfa', '#14b8a6'],
    { brand: 'Nimbus', headline: 'Welcome back', body: 'Sign in to pick up where you left off.', button: 'Sign in', social: 'Google, Apple' }],
  ['auth-editorial', 'Editorial split line', 'editorial', 'email,password', ['#f2efe8', '#f2efe8', '#111111', '#e4461f', '#111111'],
    { brand: 'THE FOLIO', headline: 'Read what matters.', body: 'Members get every issue, archive and letter.', button: 'Enter', social: '' }],
  ['auth-sheet', 'Bottom sheet app login', 'sheet', 'email,password', ['#ff8a65', '#ffffff', '#1d1410', '#f4511e', '#ffb74d'],
    { brand: 'Forkful', headline: 'Hungry? Sign in', body: 'Your saved orders are waiting.', button: 'Continue', social: 'Google, Apple' }],
  ['auth-tabs', 'Sunset tabbed card', 'tabs', 'email,password', ['#3b1d4a', '#fff8f2', '#2a1530', '#e85d75', '#ff9a5a'],
    { brand: 'Solstice', headline: 'Your next trip starts here', body: 'One account for every booking.', button: 'Continue', social: 'Google, Apple' }],
  ['auth-terminal', 'Developer terminal login', 'terminal', 'email,password', ['#05080a', '#0c1114', '#d7ffe6', '#39ff88', '#10331f'],
    { brand: '~/forge', headline: 'Authenticate to deploy', body: 'Use your work email and access key.', button: 'Run login', social: 'GitHub, GitLab' }],
  ['auth-magic', 'Magic link orbit', 'magic', 'email', ['#f4f6ff', '#ffffff', '#141833', '#4f5dff', '#aab4ff'],
    { brand: 'Orbitly', headline: 'No password needed', body: 'We will email you a secure sign-in link.', button: 'Send magic link', social: '' }],
];

export const AUTH = LIST.map(([id, name, variant, fields, [page, form, ink, accent, panel], words]) => ({
  id, name, variant, fields: fields.split(','), layout: 'auth', category: 'Login', ink,
  text: { ...words, art: '' },
  controls: [
    color('background', 'Page background', page), color('form', 'Form background', form),
    color('accent', 'Buttons and links', accent), color('panel', 'Artwork color', panel),
  ],
}));
