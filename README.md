# CINEMAX Movie App

This is a React Native final project movie app. The app uses the teacher authentication API for user accounts and TMDB API for movie data.

The app does not create its own backend or database. Authentication data is handled by the teacher API. Movie data is handled by TMDB.

## Main Technologies

- React Native
- Expo
- TypeScript
- React Navigation
- AsyncStorage
- TMDB API
- Teacher Laravel authentication API

## Project Structure

```text
src
├── components
│   ├── AppInput.tsx
│   ├── BottomMenu.tsx
│   ├── MovieItem.tsx
│   ├── PrimaryButton.tsx
│   └── ScreenHeader.tsx
├── constants
│   ├── ApiConfig.ts
│   └── Colors.ts
├── hooks
│   └── usePagination.ts
├── navigation
│   └── RootStack.tsx
├── network
│   ├── models
│   │   ├── Auth.ts
│   │   ├── Movie.ts
│   │   ├── Tmdb.ts
│   │   └── User.ts
│   └── services
│       ├── AuthService.ts
│       ├── MovieService.ts
│       ├── TokenService.ts
│       └── WatchListService.ts
└── screens
    ├── auth
    ├── home
    ├── profile
    ├── search
    └── watchlist
```

## APIs Used

### 1. Authentication API

Base URL:

```text
https://laravel-auth-api-opal.vercel.app/api/
```

Service file:

```text
src/network/services/AuthService.ts
```

Model file:

```text
src/network/models/Auth.ts
```

This API is used for:

- Register
- Login
- Logout
- Send email verification code
- Verify email code
- Send forgot password code
- Reset password
- Get user profile
- Update profile
- Update password
- Upload profile photo

### 2. TMDB API

Service file:

```text
src/network/services/MovieService.ts
```

Config file:

```text
src/constants/ApiConfig.ts
```

This API is used for:

- Now playing movies
- Upcoming movies
- Popular movies
- Top rated movies
- Movie search
- Movie detail
- Movie cast
- Poster image
- Backdrop image

## Authentication Flow

### Register

Screen:

```text
src/screens/auth/RegisterScreen.tsx
```

Flow:

```text
User enters full name, email, password
→ click Sign Up
→ app calls /register
→ API sends 6 digit code to user email
→ API returns token
→ app saves token in AsyncStorage
→ app opens Verification screen
```

Request body:

```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "user@example.com",
  "password": "password123",
  "password_confirmation": "password123",
  "remember": false
}
```

Important:

```text
Register does not need token.
Verify account needs token from register response.
```

### Verify Account

Screen:

```text
src/screens/auth/VerificationScreen.tsx
```

Flow:

```text
User enters 6 digit code
→ app calls /email/verify/check
→ app sends token in Authorization header
→ if success, go to Login screen
```

Request body:

```json
{
  "code": "123456"
}
```

Header:

```text
Authorization: Bearer token_here
```

The verification screen includes:

- 6 input boxes
- auto move to next box
- paste full code support
- 1 minute resend timer
- resend disabled while timer is running
- double-click resend protection

### Login

Screen:

```text
src/screens/auth/LoginScreen.tsx
```

Flow:

```text
User enters email and password
→ click Login
→ app calls /login
→ API returns token and is_verify
```

If `is_verify` is true:

```text
save token
→ go Home
```

If `is_verify` is false:

```text
save token
→ app calls /email/verify/send
→ go Verification screen
→ user enters code
→ app calls /email/verify/check
→ go Home
```

Request body:

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Important:

```text
Login does not need token.
The token comes from login response.
```

### Forgot Password

Screens:

```text
src/screens/auth/ResetPasswordScreen.tsx
src/screens/auth/VerificationScreen.tsx
src/screens/auth/CreatePasswordScreen.tsx
```

Flow:

```text
User clicks Forgot Password
→ enters email
→ app calls /forgot-password/send-code
→ API sends code to email
→ app opens Verification screen
→ user enters 6 digit code
→ app opens Create New Password screen
→ user enters new password and confirm password
→ app calls /forgot-password/reset
→ go Login
```

Send code body:

```json
{
  "email": "user@example.com"
}
```

Reset password body:

```json
{
  "email": "user@example.com",
  "code": "123456",
  "password": "newpassword123",
  "password_confirmation": "newpassword123"
}
```

Important:

```text
Forgot password does not need token.
User is not logged in during forgot password.
```

### Logout

Screen:

```text
src/screens/profile/ProfileScreen.tsx
```

Flow:

```text
User clicks Log Out
→ app calls /logout with token
→ app removes token from AsyncStorage
→ app clears cached profile
→ go Login
```

### Change Password

Screen:

```text
src/screens/profile/ChangePasswordScreen.tsx
```

Flow:

```text
User enters current password
→ enters new password
→ confirms new password
→ app calls /user/password with token
```

Request body:

```json
{
  "current_password": "oldpassword123",
  "password": "newpassword123",
  "password_confirmation": "newpassword123"
}
```

Important:

```text
Change password needs token because user must be logged in.
```

## Token Handling

File:

```text
src/network/services/TokenService.ts
```

The app stores the auth token in AsyncStorage:

```text
user_token
```

Used for protected APIs:

- Logout
- Profile
- Update profile
- Update password
- Upload profile photo
- Verify account
- Send registration verification code

Token rules:

```text
Register: no token
Verify account: token
Login: no token
Send verify email: token
Forgot password send code: no token
Forgot password reset: no token
Profile: token
Update profile: token
Change password: token
Logout: token
```

## Movie Flow

### Home

Screen:

```text
src/screens/home/HomeScreen.tsx
```

Home loads movies from TMDB:

- Now playing
- Upcoming
- Top rated
- Popular

When user taps a movie:

```text
go Movie Detail screen
```

### Search

Screen:

```text
src/screens/search/SearchScreen.tsx
```

Search uses TMDB search endpoint.

Search behavior:

- waits 500ms after typing
- starts search after at least 2 characters
- opens Movie Detail when a result is tapped

### Movie Detail

Screen:

```text
src/screens/home/MovieDetailScreen.tsx
```

Movie detail loads:

- movie detail
- movie cast

It also has tabs:

- About Movie
- Reviews
- Cast

### Watch List

Screen:

```text
src/screens/watchlist/WatchListScreen.tsx
```

The teacher did not provide watchlist API, so saved movies are stored locally using AsyncStorage.

Service file:

```text
src/network/services/WatchListService.ts
```

Watch list features:

- save movie from Movie Detail
- remove one movie
- clear cache from Profile
- load saved movies when opening Watch list

## Profile Flow

Screen:

```text
src/screens/profile/ProfileScreen.tsx
```

Profile uses `/user` API to get current user.

To make Profile faster:

```text
The app saves profile data in AsyncStorage cache.
Profile page shows cached data first.
Then it refreshes from API in the background.
```

Profile features:

- Profile avatar
- Edit profile
- Member badge
- Change password
- Notification toggle
- Language display
- Country display
- Clear cache
- Legal and Policies info
- Help & Feedback info
- About Us info
- Logout

### Edit Profile

Screen:

```text
src/screens/profile/EditProfileScreen.tsx
```

Edit Profile can:

- load user data
- update name and email
- upload profile photo
- update profile cache after saving

## Performance Improvements

The app uses:

- TMDB response cache in `MovieService.ts`
- Search debounce
- Parallel loading for movie detail and cast
- Profile cache
- No large TMDB response console logging

This helps the app feel faster after the first API load.

## How To Run

Open PowerShell:

```powershell
cd "D:\Term3 IT STEP\REACT NATIVE\MOVIES_APP-FINAL-EXAM-REACT-NAVTIVE"
npm install
npx expo start --web --port 8082
```

If cache is acting strange:

```powershell
npx expo start --web --port 8082 -c
```

For mobile Expo Go:

```powershell
npx expo start
```

Then scan the QR code.

## TypeScript Check

```powershell
npx tsc --noEmit
```

## Testing Notes

If register says:

```text
The email has already been taken.
```

It means the email already exists in the teacher API database. Use a new email or login with the old account.

If email code does not arrive:

```text
Check Inbox
Check Spam/Junk
Wait 1-2 minutes
Use real Gmail
Do not reuse an already registered email
```

## Important Notes For Team

- Do not create a local database.
- Do not create your own backend.
- Authentication must use teacher API.
- Movie data must use TMDB API.
- TMDB token is inside `src/constants/ApiConfig.ts`.
- Do not share the TMDB token publicly.
- Watch list is local because no watchlist API was provided.

## Summary

This app is built with React Native and Expo. It follows the teacher authentication API flow and uses TMDB for movie data. The app has complete auth screens, movie screens, profile screens, watchlist behavior, and local caching for smoother usage.
