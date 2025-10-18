import type { Resource, Task, Quiz } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';

export const placeholderResources: Omit<Resource, 'id' | 'categoryId'>[] = [
  {
    title: 'A Guide to Time Management',
    url: '#',
    type: 'article',
    topic: 'Productivity',
    createdAt: Timestamp.now(),
  },
  {
    title: 'Free Course on Git and GitHub',
    url: '#',
    type: 'course',
    topic: 'Development',
    createdAt: Timestamp.now(),
  },
  {
    title: 'How to Communicate Effectively in a Team',
    url: '#',
    type: 'video',
    topic: 'Soft Skills',
    createdAt: Timestamp.now(),
  },
  {
    title: 'React Best Practices',
    url: '#',
    type: 'document',
    topic: 'Development',
    createdAt: Timestamp.now(),
  },
];

export const placeholderTasks: Omit<Task, 'id' | 'userId'>[] = [
  {
    title: 'Update the weekly report',
    description: 'Compile the latest data and update the weekly performance report for the team.',
    status: 'todo',
    topic: 'Reporting',
    createdAt: Timestamp.now(),
  },
  {
    title: 'Ask for feedback from mentor',
    description: 'Schedule a 15-minute meeting with your mentor to discuss progress and ask for feedback.',
    status: 'todo',
    topic: 'Personal Development',
    createdAt: Timestamp.now(),
  },
  {
    title: 'Read internal documentation',
    description: 'Familiarize yourself with the project\'s internal documentation on the new feature.',
    status: 'inprogress',
    topic: 'Learning',
    createdAt: Timestamp.now(),
  },
];

export const placeholderQuizzes: Omit<Quiz, 'id' | 'categoryId'>[] = [
  {
    title: 'Magento 2 Basics',
    technology: 'Magento 2',
    questions: [
      {
        question: 'What is the command to enable a module in Magento 2?',
        options: [
          'bin/magento module:enable Vendor_Module',
          'bin/magento module:install Vendor_Module',
          'bin/magento module:on Vendor_Module',
          'bin/magento module:activate Vendor_Module',
        ],
        correctAnswer: 0,
      },
      {
        question: 'Which design pattern does Magento 2 use extensively?',
        options: ['Singleton', 'Factory', 'Observer', 'Model-View-ViewModel (MVVM)'],
        correctAnswer: 2,
      },
      {
        question: 'What is the purpose of the `di.xml` file?',
        options: [
          'To define database schemas',
          'To handle dependency injection and define class preferences',
          'To configure layout blocks',
          'To create admin grids',
        ],
        correctAnswer: 1,
      },
      {
        question: 'Which command is used to deploy static content?',
        options: [
          'bin/magento setup:static-content:deploy',
          'bin/magento setup:deploy',
          'bin/magento static:deploy',
          'bin/magento content:deploy',
        ],
        correctAnswer: 0,
      },
      {
        question: 'What are the different area codes in Magento 2?',
        options: [
          'frontend, backend, api',
          'adminhtml, frontend, webapi_rest, webapi_soap, crontab',
          'store, admin, api, cron',
          'public, private, protected',
        ],
        correctAnswer: 1,
      },
      {
        question: 'What is a plugin (interceptor) in Magento 2?',
        options: [
          'A way to rewrite a class',
          'A way to add new functionality to a theme',
          'A way to modify the behavior of public class methods by intercepting a method call before, after, or around its execution',
          'A way to create new API endpoints',
        ],
        correctAnswer: 2,
      },
      {
        question: 'What is the role of `composer.json` in a Magento 2 project?',
        options: [
          'To manage frontend dependencies',
          'To define the module version',
          'To manage PHP dependencies and Magento 2 components',
          'To configure the web server',
        ],
        correctAnswer: 2,
      },
      {
        question: 'How do you create a new theme in Magento 2?',
        options: [
          'By editing the core files',
          'By creating a directory in `app/design/frontend/<Vendor>/<theme>` and adding `theme.xml` and `registration.php`',
          'By running `bin/magento theme:create`',
          'By installing a theme from the Magento Marketplace only',
        ],
        correctAnswer: 1,
      },
      {
        question: 'What is the purpose of the `etc/module.xml` file?',
        options: [
          'To configure admin menus',
          'To define the module\'s name, version, and dependencies',
          'To handle routing',
          'To set up cron jobs',
        ],
        correctAnswer: 1,
      },
      {
        question: 'What command compiles the code?',
        options: [
          'bin/magento setup:compile',
          'bin/magento setup:di:compile',
          'bin/magento compile:code',
          'bin/magento code:compile',
        ],
        correctAnswer: 1,
      },
    ],
  },
  {
    title: 'Laravel Fundamentals',
    technology: 'Laravel',
    questions: [
        {
            question: "What is the name of Laravel's templating engine?",
            options: ["Twig", "Blade", "Smarty", "Plates"],
            correctAnswer: 1,
        },
        {
            question: "Which Artisan command is used to create a new controller?",
            options: ["make:controller", "new:controller", "controller:make", "create:controller"],
            correctAnswer: 0,
        },
        {
            question: "What is Eloquent in Laravel?",
            options: ["A templating engine", "A command-line interface", "An Object-Relational Mapper (ORM)", "A routing system"],
            correctAnswer: 2,
        },
        {
            question: "Which file is the entry point for all requests into a Laravel application?",
            options: ["/index.php", "/public/index.php", "/app/index.php", "/server.php"],
            correctAnswer: 1,
        },
        {
            question: "What is Middleware in Laravel used for?",
            options: ["To manage database migrations", "To write unit tests", "To filter HTTP requests entering your application", "To compile assets"],
            correctAnswer: 2,
        },
        {
            question: "How do you define a route in Laravel?",
            options: ["In the `routes/web.php` file", "In the `.env` file", "In the `config/app.php` file", "In a controller's constructor"],
            correctAnswer: 0,
        },
        {
            question: "What is the purpose of the `php artisan migrate` command?",
            options: ["To create a new migration file", "To run all outstanding database migrations", "To rollback the last database migration", "To show the status of each migration"],
            correctAnswer: 1,
        },
        {
            question: "What is a Service Provider in Laravel?",
            options: ["A class that provides services to the application", "The central place to configure your application", "A way to group route definitions", "A database connection handler"],
            correctAnswer: 1,
        },
        {
            question: "How can you put a Laravel application in maintenance mode?",
            options: ["php artisan down", "php artisan maintenance:on", "php artisan app:down", "php artisan stop"],
            correctAnswer: 0,
        },
        {
            question: "What is the function of the `.env` file?",
            options: ["To store application routes", "To write application logs", "To define environment-specific variables", "To store Blade templates"],
            correctAnswer: 2,
        }
    ]
  }
];
