# Smart Note Management System

A comprehensive Note Management System built with Node.js, Express, MongoDB, and GraphQL featuring user authentication, file uploads, and advanced security measures.

## 🏗️ Architecture

This project follows a **modular architecture** with separate modules for different functionalities:

- **User Module**: Authentication, profile management, password reset
- **Note Module**: Note CRUD operations, GraphQL queries
- **Shared Module**: Common utilities, middleware, configuration

## 🚀 Features

### Authentication & Security

- ✅ JWT authentication with RSA asymmetric encryption
- ✅ Password hashing with bcrypt
- ✅ Account lockout after failed login attempts
- ✅ Password reset with OTP via email
- ✅ Token revocation on logout
- ✅ Rate limiting and security headers (Helmet, CORS)
- ✅ Input validation with Joi

### Note Management

- ✅ Create, read, delete notes
- ✅ GraphQL API with filtering and pagination
- ✅ Database-level pagination
- ✅ Full-text search capabilities
- ✅ User ownership validation

### File Upload

- ✅ Profile picture upload with unique filename generation
- ✅ File type validation (JPEG, PNG, GIF, WebP)
- ✅ File size limits (5MB)
- ✅ Automatic directory creation

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd smart-note-app
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Generate RSA keys**

   ```bash
   npm run generate-keys
   ```

4. **Set up environment variables**
   Copy `.env.example` to `.env` and configure:

   ```env
   # Server Configuration
    PORT=3000
    NODE_ENV=development

    # Database
    MONGODB_URI=mongodb://localhost:27017/smart-note-app

    # JWT Configuration
    JWT_PRIVATE_KEY_PATH=./keys/private.pem
    JWT_PUBLIC_KEY_PATH=./keys/public.pem
    JWT_EXPIRES_IN=24h

    # Email Configuration
    EMAIL_HOST=
    EMAIL_USER=
    EMAIL_PASS=
    EMAIL_PORT=
    EMAIL_SECURE=

    # Security
    BCRYPT_ROUNDS=12
    OTP_EXPIRES_IN=600000
    MAX_LOGIN_ATTEMPTS=5
    LOCKOUT_TIME=900000

    # Rate Limiting
    RATE_LIMIT_WINDOW=900000
    RATE_LIMIT_MAX_REQUESTS=100
   ```

5. **Start the application**

   ```bash
   # Development
   npm run dev

   # Production
   npm start
   ```

## 🔗 API Endpoints

### User Authentication

- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `POST /api/users/logout` - User logout (revoke token)
- `POST /api/users/forgot-password` - Request password reset
- `POST /api/users/reset-password` - Reset password with OTP
- `PATCH /api/users/upload-profile-pic` - Upload profile picture

### Notes

- `POST /api/notes` - Create note
- `DELETE /api/notes/:id` - Delete note
- `GET /graphql` - GraphQL endpoint for querying notes

### GraphQL Query Example

```graphql
query GetNotes($userId: ID, $page: Int, $limit: Int) {
  notes(userId: $userId, page: $page, limit: $limit) {
    notes {
      _id
      title
      content
      createdAt
      ownerId {
        email
        profilePicture
      }
    }
    pagination {
      currentPage
      totalPages
      totalCount
      hasNextPage
      hasPrevPage
    }
  }
}
```

## 🔒 Security Features

- **JWT with RSA encryption**: Asymmetric key signing and verification
- **Password security**: bcrypt hashing with configurable rounds
- **Account protection**: Login attempt limits and temporary lockouts
- **Token management**: Revocation system for secure logout
- **Input validation**: Comprehensive validation using Joi
- **Rate limiting**: Configurable request rate limits
- **File upload security**: Type and size validation with unique naming
- **Email security**: OTP-based password reset with expiration

## 📊 Database Schema

### User Collection

```javascript
{
  email: String (unique, required),
  password: String (hashed, required),
  profilePicture: String,
  loginAttempts: Number,
  lockUntil: Date,
  resetPasswordOTP: {
    code: String,
    expires: Date,
    used: Boolean
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Note Collection

```javascript
{
  title: String (required, max: 200),
  content: String (required, max: 5000),
  ownerId: ObjectId (ref: User, required),
  createdAt: Date,
  updatedAt: Date
}
```

### Revoked Token Collection

```javascript
{
  token: String (unique, required),
  userId: ObjectId (ref: User, required),
  revokedAt: Date,
  expiresAt: Date (TTL index)
}
```

## 🧪 Testing with Postman

Import the provided Postman collection (`Smart-Note-App.postman_collection.json`) to test all endpoints.

## 📝 Development Guidelines

- **Modular structure**: Each feature has its own controllers, services, models, and routes
- **Service layer**: Business logic separated from controllers
- **Error handling**: Centralized error handling with proper HTTP status codes
- **Logging**: Structured logging for debugging and monitoring
- **Validation**: Input validation at multiple levels
- **Security first**: All endpoints properly secured and validated

## 🚀 Performance Optimizations

- **Database indexing**: Optimized queries with proper indexes
- **Pagination**: Database-level pagination for large datasets
- **File handling**: Efficient file upload with size and type validation
- **JWT optimization**: Asymmetric encryption with proper key management
- **Memory management**: Proper cleanup of expired tokens

## 🔧 Configuration

The application uses environment variables for configuration. Key settings include:

- **Database**: MongoDB connection string
- **Security**: JWT key paths, bcrypt rounds, rate limiting
- **Email**: SMTP configuration for password reset
- **File uploads**: Size limits and allowed file types

## 📁 Project Structure Details

```
src/
├── modules/
│   ├── user/                    # User authentication module
│   │   ├── controllers/         # HTTP request handlers
│   │   ├── models/             # Database models
│   │   ├── routes/             # API routes
│   │   ├── middleware/         # User-specific middleware
│   │   ├── services/           # Business logic
│   │   └── index.js            # Module exports
│   ├── note/                   # Note management module
│   │   ├── controllers/        # Note CRUD operations
│   │   ├── models/            # Note database model
│   │   ├── routes/            # Note API routes
│   │   ├── graphql/           # GraphQL schema and resolvers
│   │   ├── services/          # Note business logic
│   │   ├── middleware/        # Note validation
│   │   └── index.js           # Module exports
│   └── shared/                # Common utilities
│       ├── config/            # Database, JWT configuration
│       ├── middleware/        # Global middleware
│       └── utils/             # Helper functions
└── app.js                     # Main application setup
```

## 🔍 Error Handling

The application implements comprehensive error handling:

- **Validation errors**: Client-side validation feedback
- **Authentication errors**: Proper HTTP status codes
- **Database errors**: Mongoose error handling
- **File upload errors**: Multer error management
- **Global error handler**: Centralized error processing

## 📧 Email Configuration

For password reset functionality, configure SMTP settings:

1. **Gmail setup**: Enable 2FA and generate app password
2. **Environment variables**: Set EMAIL_USER and EMAIL_PASS
3. **SMTP settings**: Configure host, port, and security options

## 🔐 JWT Key Management

The application uses RSA asymmetric encryption:

1. **Generate keys**: Run `npm run generate-keys`
2. **Key storage**: Keys stored in `/keys` directory
3. **Security**: Private key for signing, public key for verification
4. **Rotation**: Keys can be rotated without breaking existing tokens

## 📊 Database Indexes

Optimized database performance with indexes:

```javascript
// User indexes
{ email: 1 }                    // Unique email lookup
{ resetPasswordOTP.expires: 1 } // OTP cleanup

// Note indexes
{ ownerId: 1, createdAt: -1 }  // User's notes sorted by date
{ title: "text", content: "text" } // Full-text search

// Token indexes
{ token: 1 }                    // Token revocation lookup
{ expiresAt: 1 }               // TTL for automatic cleanup
```

## 🛡️ Security Best Practices

- **Password policies**: Minimum length, complexity requirements
- **Rate limiting**: Prevent brute force attacks
- **Token management**: Secure generation and revocation
- **File validation**: Strict type and size checking
- **SQL injection**: MongoDB protection with proper validation
- **XSS protection**: Input sanitization and validation
- **CORS configuration**: Proper cross-origin resource sharing

## 🚦 API Response Format

Consistent API responses across all endpoints:

### Success Response

```json
{
  "message": "Operation successful",
  "data": { ... },
  "pagination": { ... } // For paginated responses
}
```

### Error Response

```json
{
  "error": "Error message",
  "details": [ ... ] // For validation errors
}
```

## 🧪 Testing Strategy

### Manual Testing

1. Use provided Postman collection
2. Test all authentication flows
3. Verify file upload functionality
4. Test GraphQL queries
5. Validate error scenarios

## 📈 Monitoring and Logging

The application includes structured logging:

- **Info logs**: Server startup, database connection
- **Error logs**: All errors with stack traces
- **Warn logs**: Security violations, rate limit hits

## 🔄 Development Workflow

1. **Feature development**: Create in appropriate module
2. **Service layer**: Implement business logic
3. **Controller layer**: Handle HTTP requests/responses
4. **Validation**: Add input validation
5. **Testing**: Manual testing with Postman
6. **Documentation**: Update API documentation

## 📋 Deployment Checklist

- [ ] Environment variables configured
- [ ] RSA keys generated and secured
- [ ] MongoDB connection established
- [ ] Email service configured
- [ ] File upload directory created
- [ ] Rate limiting configured
- [ ] Security headers enabled
- [ ] Error logging implemented
