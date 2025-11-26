# Full Stack Todo App

A robust, full-stack Todo application built with React Native (Expo) for the client and Node.js/Express with MongoDB for the backend. This application features user authentication, task management with priorities and due dates, and a modern, responsive UI.

## Features

- **User Authentication**: Secure Login and Registration using JWT and Bcrypt.
- **Task Management**: Create, Read, Update, and Delete (CRUD) tasks.
- **Task Details**: Add titles, descriptions, priority levels, and due dates to tasks.
- **Profile Management**: View and update user profile information.
- **Modern UI**: Clean and responsive design using React Native.
- **TypeScript**: Fully typed codebase for both client and server for better maintainability.

## Tech Stack

### Client
- **Framework**: React Native (Expo)
- **Language**: TypeScript
- **Navigation**: React Navigation (Native Stack)
- **State/API**: Axios, Context API (inferred)
- **Storage**: Async Storage
- **UI Components**: React Native Screens, Safe Area Context

### Server
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB (with Mongoose)
- **Authentication**: JSON Web Tokens (JWT), Bcryptjs
- **Utilities**: Dotenv, Cors

## Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v14 or higher)
- [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/)
- [Expo Go](https://expo.dev/client) app on your mobile device (or an emulator)
- [MongoDB](https://www.mongodb.com/) (Local instance or Atlas cluster)

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd todo_app
```

### 2. Backend Setup (Server)
Navigate to the server directory and install dependencies:
```bash
cd server
npm install
# or
pnpm install
```

Create a `.env` file in the `server` directory with the following variables:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/todo_app  # Or your MongoDB Atlas URI
JWT_SECRET=your_super_secret_key
```

Start the server:
```bash
npm start
```
The server will run on `http://localhost:5000`.

### 3. Frontend Setup (Client)
Open a new terminal, navigate to the root directory (if you are in `server`, go back up):
```bash
cd ..
npm install
# or
pnpm install
```

Start the Expo development server:
```bash
npx expo start
```
Scan the QR code with the Expo Go app on your phone, or press `a` for Android emulator / `i` for iOS simulator.

## API Documentation

### Authentication (`/api/auth`)

| Method | Endpoint | Description | Body Parameters |
| :--- | :--- | :--- | :--- |
| POST | `/register` | Register a new user | `name`, `email`, `password` |
| POST | `/login` | Login user | `email`, `password` |
| GET | `/profile` | Get current user profile | (Requires Auth Token) |
| PUT | `/profile` | Update user profile | `name` (Requires Auth Token) |

### Tasks (`/api/tasks`)
All task endpoints require a valid Auth Token in the header.

| Method | Endpoint | Description | Body Parameters |
| :--- | :--- | :--- | :--- |
| GET | `/` | Get all tasks for user | - |
| POST | `/` | Create a new task | `title`, `description`, `priority`, `dueDate` |
| PATCH | `/:id` | Update a task | `title`, `description`, `priority`, `dueDate`, `completed` |
| DELETE | `/:id` | Delete a task | - |

## Project Structure

```
todo_app/
├── App.tsx             # Main Client Entry Point
├── screens/            # React Native Screens
├── components/         # Reusable UI Components
├── context/            # React Context (Auth, etc.)
├── api/                # API Service calls
├── server/             # Backend Code
│   ├── index.ts        # Server Entry Point
│   ├── routes/         # API Routes
│   ├── models/         # Mongoose Models
│   └── middleware/     # Auth Middleware
└── ...
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.
