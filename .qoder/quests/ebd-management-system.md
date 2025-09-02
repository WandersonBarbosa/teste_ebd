# EBD Management System - Sistema de Gerenciamento da Escola Bíblica Dominical

## Overview

The EBD Management System is a comprehensive full-stack application designed to manage Sunday School (Escola Bíblica Dominical) operations. The system consists of a mobile application for teachers and students, and a web platform for secretaries to manage administrative tasks and generate reports.

### Core Features
- **Mobile App**: Class management, attendance tracking, Bible/magazine tracking, student points system
- **Web Platform**: Real-time data management, comprehensive reporting, user administration
- **Real-time Synchronization**: Live updates between mobile and web platforms

### Technology Stack
- **Backend**: Node.js with Fastify framework
- **Database**: PostgreSQL with Drizzle ORM
- **Validation**: Zod schemas
- **Real-time Communication**: Socket.IO
- **Web Frontend**: React.js with Tailwind CSS
- **Mobile**: React Native

## Architecture

### System Architecture Overview

```mermaid
graph TB
    subgraph "Client Layer"
        A[React Native Mobile App]
        B[React Web App]
    end
    
    subgraph "Communication Layer"
        C[Socket.IO Real-time Events]
        D[REST API Gateway]
    end
    
    subgraph "Backend Services"
        E[Fastify Server]
        F[Authentication Service]
        G[Class Management Service]
        H[Attendance Service]
        I[Reporting Service]
        J[User Management Service]
    end
    
    subgraph "Data Layer"
        K[(PostgreSQL Database)]
        L[Drizzle ORM]
    end
    
    A --> C
    A --> D
    B --> C
    B --> D
    C --> E
    D --> E
    E --> F
    E --> G
    E --> H
    E --> I
    E --> J
    F --> L
    G --> L
    H --> L
    I --> L
    J --> L
    L --> K
```

## Data Models & Database Schema

### Core Entities

```mermaid
erDiagram
    USER ||--o{ CLASS : manages
    USER ||--o{ STUDENT : supervises
    CLASS ||--o{ STUDENT : contains
    CLASS ||--o{ ATTENDANCE : has
    STUDENT ||--o{ ATTENDANCE : participates
    ATTENDANCE ||--o{ ATTENDANCE_ITEM : includes
    CLASS ||--o{ CLASS_HISTORY : records
    
    USER {
        uuid id PK
        string name
        string email
        string phone
        enum role
        string password_hash
        timestamp created_at
        timestamp updated_at
    }
    
    CLASS {
        uuid id PK
        string name
        string description
        uuid teacher_id FK
        boolean active
        timestamp created_at
        timestamp updated_at
    }
    
    STUDENT {
        uuid id PK
        string name
        string phone
        date birth_date
        uuid class_id FK
        integer total_points
        boolean active
        timestamp created_at
        timestamp updated_at
    }
    
    ATTENDANCE {
        uuid id PK
        uuid class_id FK
        date attendance_date
        uuid created_by FK
        integer total_students
        integer total_bibles
        integer total_magazines
        integer total_visitors
        decimal offering_amount
        timestamp created_at
    }
    
    ATTENDANCE_ITEM {
        uuid id PK
        uuid attendance_id FK
        uuid student_id FK
        boolean present
        boolean has_bible
        boolean has_magazine
        timestamp created_at
    }
    
    CLASS_HISTORY {
        uuid id PK
        uuid class_id FK
        string lesson_title
        string lesson_content
        date lesson_date
        uuid teacher_id FK
        timestamp created_at
    }
```

## Mobile Application Architecture

### Component Hierarchy

```mermaid
graph TB
    A[App Root] --> B[Authentication Stack]
    A --> C[Main Tab Navigator]
    
    B --> D[Login Screen]
    B --> E[Register Screen]
    
    C --> F[Classes Tab]
    C --> G[Students Tab]
    C --> H[Attendance Tab]
    C --> I[Reports Tab]
    C --> J[Profile Tab]
    
    F --> K[Class List]
    F --> L[Class Details]
    F --> M[Create/Edit Class]
    
    G --> N[Student List]
    G --> O[Student Details]
    G --> P[Add Student]
    
    H --> Q[Take Attendance]
    H --> R[Attendance History]
    H --> S[Attendance Details]
    
    I --> T[Student Reports]
    I --> U[Class Reports]
    I --> V[Points Ranking]
    
    J --> W[User Profile]
    J --> X[Settings]
```

### State Management

```mermaid
graph LR
    A[Redux Store] --> B[Auth Slice]
    A --> C[Classes Slice]
    A --> D[Students Slice]
    A --> E[Attendance Slice]
    A --> F[Reports Slice]
    
    B --> G[User Data]
    B --> H[Token Management]
    
    C --> I[Class List]
    C --> J[Active Class]
    
    D --> K[Student List]
    D --> L[Student Details]
    
    E --> M[Current Attendance]
    E --> N[Attendance History]
    
    F --> O[Generated Reports]
    F --> P[Report Cache]
```

### Mobile Features Implementation

#### Attendance Management
- **Real-time Attendance Taking**: Quick check-in interface with Bible/magazine tracking
- **Offline Support**: Local storage with sync when connection restored
- **Points System**: Automatic points calculation for Bible carriers

#### Class Management
- **Class Overview**: Student count, attendance rates, performance metrics
- **Student Profiles**: Contact information, attendance history, points earned
- **Lesson History**: Record and track lesson content and participation

## Web Platform Architecture

### Component Architecture

```mermaid
graph TB
    A[Web App Root] --> B[Auth Provider]
    B --> C[Dashboard Layout]
    
    C --> D[Navigation Sidebar]
    C --> E[Main Content Area]
    C --> F[Real-time Status Bar]
    
    D --> G[Dashboard Link]
    D --> H[Classes Management]
    D --> I[Students Management]
    D --> J[Users Management]
    D --> K[Reports Section]
    
    E --> L[Dashboard Overview]
    E --> M[Class Management Pages]
    E --> N[Student Management Pages]
    E --> O[User Administration]
    E --> P[Reports & Analytics]
    
    F --> Q[Live Attendance Updates]
    F --> R[System Status]
    F --> S[Active Users]
```

### Web Platform Features

#### Real-time Dashboard
- **Live Metrics**: Current attendance across all classes
- **Performance Indicators**: Percentage calculations and totals
- **Activity Feed**: Real-time updates from mobile app usage

#### Administrative Management
- **User Registration**: Manage teachers, students, and secretaries
- **Class Organization**: Create, edit, and archive classes
- **Contact Management**: Phone numbers and communication records

#### Comprehensive Reporting
- **Attendance Reports**: Detailed attendance patterns and statistics
- **Birthday Tracking**: Upcoming birthdays for outreach
- **Frequency Rankings**: Student engagement metrics

## API Endpoints Reference

### Authentication Endpoints
- `POST /auth/login` - User authentication
- `POST /auth/register` - New user registration
- `POST /auth/refresh` - Token refresh
- `POST /auth/logout` - User logout

### Class Management
- `GET /api/classes` - List all classes
- `POST /api/classes` - Create new class
- `GET /api/classes/:id` - Get class details
- `PUT /api/classes/:id` - Update class information
- `DELETE /api/classes/:id` - Archive class

### Student Management
- `GET /api/students` - List students (with filtering)
- `POST /api/students` - Add new student
- `GET /api/students/:id` - Get student details
- `PUT /api/students/:id` - Update student information
- `DELETE /api/students/:id` - Deactivate student

### Attendance Operations
- `POST /api/attendance` - Submit attendance record
- `GET /api/attendance/class/:classId` - Get class attendance history
- `GET /api/attendance/student/:studentId` - Get student attendance history
- `PUT /api/attendance/:id` - Update attendance record

### Reporting Endpoints
- `GET /api/reports/dashboard` - Dashboard statistics
- `GET /api/reports/attendance` - Attendance reports
- `GET /api/reports/birthdays` - Birthday reports
- `GET /api/reports/points-ranking` - Student points ranking

## Business Logic Layer

### Attendance Processing Service

```mermaid
flowchart TD
    A[Attendance Submission] --> B{Validate Data}
    B -->|Invalid| C[Return Validation Error]
    B -->|Valid| D[Process Student Records]
    
    D --> E[Calculate Bible Points]
    E --> F[Update Student Points]
    F --> G[Save Attendance Record]
    G --> H[Broadcast Real-time Update]
    H --> I[Generate Notifications]
    
    E --> J{Student Has Bible?}
    J -->|Yes| K[Add Bible Points]
    J -->|No| L[Skip Points]
    K --> F
    L --> F
```

### Points System Logic

```mermaid
graph LR
    A[Student Attendance] --> B{Has Bible?}
    B -->|Yes| C[+10 Points]
    B -->|No| D[+0 Points]
    
    C --> E[Update Total Points]
    D --> E
    E --> F[Recalculate Rankings]
    F --> G[Update Leaderboard]
```

### Report Generation Service

```mermaid
flowchart TD
    A[Report Request] --> B[Identify Report Type]
    B --> C{Report Type}
    
    C -->|Attendance| D[Query Attendance Data]
    C -->|Student Performance| E[Query Student Records]
    C -->|Class Statistics| F[Query Class Data]
    
    D --> G[Calculate Percentages]
    E --> H[Calculate Points & Rankings]
    F --> I[Calculate Class Metrics]
    
    G --> J[Format Report Data]
    H --> J
    I --> J
    J --> K[Cache Results]
    K --> L[Return Formatted Report]
```

## Real-time Communication Architecture

### Socket.IO Event Handling

```mermaid
graph TB
    A[Mobile App Events] --> B[Socket.IO Server]
    C[Web Platform Events] --> B
    
    B --> D[attendance:submitted]
    B --> E[student:updated]
    B --> F[class:modified]
    B --> G[report:generated]
    
    D --> H[Update Dashboard Metrics]
    E --> I[Refresh Student Lists]
    F --> J[Update Class Information]
    G --> K[Notify Report Availability]
    
    H --> L[Broadcast to Web Clients]
    I --> L
    J --> L
    K --> L
```

### Event Types and Payloads

| Event Type | Trigger | Payload | Recipients |
|------------|---------|---------|------------|
| `attendance:submitted` | Attendance taken | `{classId, date, totals}` | Web secretaries |
| `student:joined` | New student added | `{studentId, classId, name}` | Class teachers |
| `points:updated` | Points calculated | `{studentId, newTotal, change}` | Student's class |
| `report:ready` | Report generated | `{reportId, type, timestamp}` | Requesting user |

