
# Advanced Task Manager & Team Collaboration

## Student Information

- Name: Eyüp Yahya Süzen
- Student ID: 73841
- Course: Team Project - IT
- Version: 2.0.0

## Project Description

An extended web-based Task Manager application using
HTML, CSS, JavaScript and Supabase.

The application supports task management, categories,
relational database operations, filtering and statistics.

## Technologies

- HTML5
- CSS3
- JavaScript
- PostgreSQL
- Supabase
- REST API
- Git and GitHub
- GitHub Pages

## Features

- Create, display, edit and delete tasks
- Mark tasks as completed or incomplete
- Create and display categories
- Assign categories to tasks
- Change task categories
- Filter tasks by category
- Filter tasks by completion status
- Persistent database storage
- Dynamic task statistics (planned team contribution)

## Database Structure

### Categories Table

| Column | Type | Description |
|---|---|---|
| id | BIGINT | Primary key, automatically generated |
| name | TEXT | Required category name |

### Tasks Table

| Column | Type | Description |
|---|---|---|
| id | BIGINT | Primary key, automatically generated |
| title | TEXT | Required task title |
| description | TEXT | Optional task description |
| completed | BOOLEAN | Default false |
| category_id | BIGINT | Foreign key referencing categories.id |

## Database Relationship

The application uses a one-to-many relationship between
categories and tasks.

One category can contain multiple tasks.
Each task belongs to one category.

The category_id column in the tasks table is a foreign
key referencing the id column in the categories table.

A separate Supabase project is used to protect the
database of the original Task Manager assignment.

## REST API Examples

| Method | Endpoint | Description |
|---|---|---|
| GET | /categories?select=* | Get all categories |
| POST | /categories | Create a category |
| GET | /tasks?select=*,categories(name) | Get tasks with category names |
| GET | /tasks?category_id=eq.1 | Filter tasks by category |
| GET | /tasks?completed=eq.false | Get incomplete tasks |
| POST | /tasks | Create a task |
| PATCH | /tasks?id=eq.1 | Update a task |
| DELETE | /tasks?id=eq.1 | Delete a task |

Example IDs must correspond to existing database records.

## Project Structure

- index.html - Main application
- app.js - Application logic and REST API requests
- style.css - Application styling
- config.json - Public Supabase configuration
- database.sql - Database structure and RLS policies
- info.json - Application information
- README.md - Project documentation
- statistics.html - Planned partner contribution

## Project Links

Repository:
https://github.com/vistula-team-project-73841/vistula-task-manager-extended

Live Application:
https://vistula-team-project-73841.github.io/vistula-task-manager-extended/

## Team Collaboration

- Partner Student ID: 74149
- Incoming Pull Request: Pending
- Outgoing Pull Request: Pending

The statistics page will be implemented through
GitHub Pull Requests.

## Running Locally

Start a local HTTP server:

    python3 -m http.server 8000

Open http://localhost:8000 in a web browser.

## Security

The application uses a public Supabase publishable key
and Row Level Security policies for demonstration data.

No secret keys or database passwords are included.
