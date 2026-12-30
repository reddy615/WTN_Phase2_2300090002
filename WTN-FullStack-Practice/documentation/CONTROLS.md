# Component and architecture comparisons

## React composition

| Pattern | Source example | Why use it |
|---|---|---|
| Normal component | StudentCard | Props describe one student. The parent decides how many cards to render. |
| Higher-order component | withLogger wraps StudentList and CourseList | Share mount and cleanup behaviour between components. |
| Render prop | RenderCount supplies count and increment to its child function | Let the caller choose how to display the current count. |

The controlled registration form reads values from React state. The practice search is uncontrolled. Its input retains the current text until the form submits, when a ref reads the value. The class lifecycle and effect examples log mount, change and cleanup in the browser console. The calculator uses an illustrative 40% average as the pass threshold. The worksheet does not supply a pass threshold.

## Angular bindings

The profile interpolates text using double braces. The card binds its title to an email, emits the selected student on click, and accepts an input property. The parent stores the selected record. ngModel synchronises the filter and template form. Reactive forms keep validators in the TypeScript class. The StudentService provider centralises HTTP calls and the interceptor adds the bearer token. The Home page contains a traditional directive comparison and currency formatting example. The dashboard demonstrates modern control flow and sorting.

## Monolith and distributed services

A monolith is packaged and deployed as a single process and can call its modules in memory. Here that is the monolith launcher, which scans the student, course and marks packages together. All repositories share one data source. Separating the services adds network calls, independent schemas, discovery, failure handling and observability needs. The gateway provides one API base. Direct requests to the three ports bypass the gateway but still require a valid JWT.

## Files used in the frontend exercises

In React, index.html loads src/main.jsx, which mounts App.jsx inside BrowserRouter. public contains the sample JSON. The Node HTTP lab streams that file to the client and returns a Buffer on an unknown route. In Angular, angular.json configures the build and assets, src/main.ts bootstraps the application and src/app contains services, forms and the dashboard. Both projects declare npm dependencies and scripts in package.json. Keep their lockfiles for reproducible installations.
