# Healthcare PWA

A Progressive Web App (PWA) built with React, Vite, and Firebase for modern healthcare services and patient management.

## ✨ Features

- **Progressive Web App** - Installable on mobile and desktop devices
- **Firebase Authentication** - Secure user registration and login
- **Responsive Design** - Built with TailwindCSS for all screen sizes
- **Healthcare Dashboard** - Patient health metrics and activity tracking
- **User Profiles** - Comprehensive health information management
- **Modern UI/UX** - Clean, accessible interface designed for healthcare

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Firebase project

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd healthcare-pwa
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication (Email/Password)
   - Enable Firestore Database
   - Copy your Firebase config to `src/config/firebase.js`

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

## 🔧 Configuration

### Firebase Setup

Update `src/config/firebase.js` with your Firebase project details:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-messaging-sender-id",
  appId: "your-app-id"
};
```

### PWA Configuration

The PWA is configured in `vite.config.js` with:
- Service worker registration
- App manifest
- Offline caching
- Install prompts

## 📱 PWA Features

- **Installable** - Add to home screen on mobile/desktop
- **Offline Support** - Caches resources for offline use
- **Push Notifications** - Ready for healthcare alerts
- **App-like Experience** - Full-screen, standalone mode

## 🏗️ Project Structure

```
healthcare-pwa/
├── public/
│   ├── manifest.json          # PWA manifest
│   └── index.html            # Main HTML file
├── src/
│   ├── components/           # Reusable components
│   │   ├── Navbar.jsx       # Navigation component
│   │   └── PrivateRoute.jsx # Route protection
│   ├── contexts/            # React contexts
│   │   └── AuthContext.jsx  # Firebase authentication
│   ├── pages/               # Page components
│   │   ├── Home.jsx         # Landing page
│   │   ├── Login.jsx        # User login
│   │   ├── Register.jsx     # User registration
│   │   ├── Dashboard.jsx    # Main dashboard
│   │   └── Profile.jsx      # User profile
│   ├── config/              # Configuration files
│   │   └── firebase.js      # Firebase setup
│   ├── App.jsx              # Main app component
│   ├── index.css            # TailwindCSS styles
│   └── main.jsx             # App entry point
├── tailwind.config.js       # TailwindCSS configuration
├── postcss.config.js        # PostCSS configuration
├── vite.config.js           # Vite build configuration
└── package.json             # Dependencies and scripts
```

## 🎨 Styling

- **TailwindCSS** - Utility-first CSS framework
- **Custom Components** - Pre-built component classes
- **Responsive Design** - Mobile-first approach
- **Healthcare Theme** - Professional medical color scheme

## 🔐 Authentication

- **Firebase Auth** - Email/password authentication
- **Protected Routes** - Secure access to user data
- **User Profiles** - Personalized health information
- **Session Management** - Persistent login state

## 📊 Dashboard Features

- **Health Metrics** - Quick overview of key health data
- **Recent Activity** - Timeline of healthcare events
- **Quick Actions** - Common healthcare tasks
- **Health Tips** - Wellness recommendations

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Firebase Hosting

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Initialize Firebase Hosting:
   ```bash
   firebase init hosting
   ```

4. Deploy:
   ```bash
   firebase deploy
   ```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the Firebase documentation
- Review the Vite and React documentation

## 🔮 Future Enhancements

- **Telemedicine Integration** - Video consultations
- **Health Records** - FHIR compliance
- **Medication Tracking** - Prescription management
- **Appointment Scheduling** - Calendar integration
- **Health Analytics** - Data visualization
- **Emergency Alerts** - Critical health notifications

---

Built with ❤️ for better healthcare technology
