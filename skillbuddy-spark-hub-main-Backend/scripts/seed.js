const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Module = require('../models/Module');
const CTF = require('../models/CTF');
const Job = require('../models/Job');

// Sample data
const sampleModules = [
  {
    title: "Web Development Fundamentals",
    description: "Master the core technologies of web development including HTML, CSS, and JavaScript. Learn to build responsive, interactive websites from scratch.",
    category: "Web Development",
    difficulty: "Beginner",
    estimatedTime: 120,
    isPublished: true,
    lessons: [
      {
        title: "Introduction to Web Development",
        content: "Web development is the process of creating websites and web applications that run on the internet or intranet. It involves two main aspects: frontend development (what users see and interact with) and backend development (server-side logic, databases, and APIs). Modern web development encompasses a wide range of technologies, frameworks, and best practices that enable developers to create dynamic, responsive, and user-friendly web experiences. This comprehensive field combines creativity with technical skills, requiring knowledge of multiple programming languages, design principles, and development tools. As the internet continues to evolve, web development remains one of the most in-demand and rewarding career paths in technology.",
        order: 1
      },
      {
        title: "HTML: The Structure of the Web",
        content: "HTML (HyperText Markup Language) is the foundation of every web page. It provides the structural framework that defines the content and layout of web documents. HTML uses a system of tags and attributes to organize text, images, links, forms, and other elements into a coherent structure that browsers can interpret and display. Understanding HTML is essential for any web developer, as it forms the backbone upon which all other web technologies are built. Modern HTML5 introduces semantic elements, improved accessibility features, and enhanced multimedia support, making it more powerful and expressive than ever before. Learning HTML involves understanding document structure, proper tag usage, accessibility principles, and how to create well-formed, valid markup that works across different browsers and devices.",
        order: 2
      },
      {
        title: "CSS: Styling and Layout",
        content: "CSS (Cascading Style Sheets) is the language that brings web pages to life with colors, fonts, layouts, and animations. It separates the presentation layer from the content structure, allowing developers to create visually appealing and responsive designs. CSS enables precise control over typography, spacing, colors, and positioning, while also supporting advanced features like flexbox, grid layouts, and CSS animations. Modern CSS includes powerful features like custom properties (variables), advanced selectors, and responsive design techniques that make websites look great on any device. Understanding CSS involves learning selectors, the box model, positioning, responsive design principles, and how to create maintainable, scalable stylesheets that work across different browsers and screen sizes.",
        order: 3
      },
      {
        title: "JavaScript: Adding Interactivity",
        content: "JavaScript is the programming language that makes web pages interactive and dynamic. It runs in the browser and enables features like form validation, animations, API calls, and user interface updates without requiring page reloads. JavaScript has evolved from a simple scripting language into a powerful, versatile language that supports both frontend and backend development. Modern JavaScript includes features like ES6+ syntax, async/await, modules, and powerful frameworks like React, Vue, and Angular. Learning JavaScript involves understanding variables, functions, objects, arrays, DOM manipulation, event handling, asynchronous programming, and how to write clean, efficient code that follows best practices and design patterns.",
        order: 4
      },
      {
        title: "Responsive Design and Mobile-First Development",
        content: "Responsive web design ensures that websites look and function perfectly on all devices, from desktop computers to smartphones and tablets. This approach uses flexible layouts, scalable images, and CSS media queries to adapt content to different screen sizes and orientations. Mobile-first development starts with designing for mobile devices and progressively enhancing the experience for larger screens. This methodology recognizes that most users now access the web through mobile devices and prioritizes performance, usability, and accessibility. Learning responsive design involves understanding viewport meta tags, flexible grid systems, responsive images, touch-friendly interfaces, and performance optimization techniques that ensure fast loading times across all devices.",
        order: 5
      }
    ],
    questions: [
      {
        question: "What does HTML stand for?",
        options: ["HyperText Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlink and Text Markup Language"],
        correctAnswer: "HyperText Markup Language",
        explanation: "HTML stands for HyperText Markup Language, which is the standard markup language for creating web pages and web applications."
      },
      {
        question: "What is the primary purpose of CSS?",
        options: ["To create web page structure", "To style and format web pages", "To add interactivity to web pages", "To store data"],
        correctAnswer: "To style and format web pages",
        explanation: "CSS (Cascading Style Sheets) is used to control the presentation, formatting, and layout of web pages, including colors, fonts, spacing, and positioning."
      },
      {
        question: "What is responsive web design?",
        options: ["Designing only for mobile devices", "Creating websites that adapt to different screen sizes", "Using only CSS for styling", "Creating static web pages"],
        correctAnswer: "Creating websites that adapt to different screen sizes",
        explanation: "Responsive web design is an approach that makes web pages render well on a variety of devices and window or screen sizes, from mobile phones to desktop computers."
      }
    ]
  },
  {
    title: "Full Stack Development",
    description: "Learn to build complete web applications from frontend to backend. Master modern frameworks, databases, and deployment strategies for full-stack development.",
    category: "Full Stack Development",
    difficulty: "Intermediate",
    estimatedTime: 180,
    isPublished: true,
    lessons: [
      {
        title: "Understanding Full Stack Development",
        content: "Full stack development involves working on both the frontend (client-side) and backend (server-side) portions of web applications. A full stack developer has the skills to handle all aspects of web development, from designing user interfaces to managing databases and server infrastructure. This comprehensive approach requires knowledge of multiple programming languages, frameworks, databases, and deployment technologies. Full stack developers are highly valued in the industry because they can work independently on entire projects and understand how different parts of an application interact with each other. The field encompasses frontend technologies like HTML, CSS, JavaScript, and modern frameworks, as well as backend technologies like Node.js, Python, Java, or C#, along with database management systems and cloud platforms.",
        order: 1
      },
      {
        title: "Frontend Technologies and Frameworks",
        content: "Modern frontend development goes beyond basic HTML, CSS, and JavaScript to include powerful frameworks and libraries that streamline development and improve user experience. React, Vue.js, and Angular are among the most popular frontend frameworks that provide component-based architectures, state management, and efficient rendering. These frameworks enable developers to build complex, interactive user interfaces with reusable components, making code more maintainable and scalable. Understanding these technologies involves learning component lifecycle, state management, routing, form handling, and integration with APIs. Additionally, modern frontend development includes tools like Webpack, Babel, and various build tools that optimize code for production deployment.",
        order: 2
      },
      {
        title: "Backend Development and APIs",
        content: "Backend development focuses on server-side logic, database management, and API creation that powers web applications. This involves choosing appropriate programming languages and frameworks, designing database schemas, implementing authentication and authorization, and creating RESTful or GraphQL APIs. Popular backend technologies include Node.js with Express, Python with Django or Flask, Java with Spring, and C# with ASP.NET. Understanding backend development requires knowledge of HTTP protocols, database design principles, security best practices, and how to handle user authentication, data validation, and error handling. Backend developers must also understand how to optimize database queries, implement caching strategies, and ensure application security.",
        order: 3
      },
      {
        title: "Database Design and Management",
        content: "Databases are the foundation of most web applications, storing and managing the data that applications need to function. Understanding database design involves learning about relational databases like MySQL, PostgreSQL, and SQL Server, as well as NoSQL databases like MongoDB, Redis, and Cassandra. Database design principles include normalization, indexing, relationships between tables, and query optimization. Developers must understand how to write efficient SQL queries, design database schemas that scale with application growth, and implement proper data validation and integrity constraints. Modern applications often use both relational and NoSQL databases depending on their specific needs, requiring developers to understand the strengths and weaknesses of different database systems.",
        order: 4
      },
      {
        title: "Deployment and DevOps",
        content: "Deploying full stack applications involves understanding cloud platforms, containerization, and continuous integration/continuous deployment (CI/CD) pipelines. Modern deployment strategies include using cloud services like AWS, Azure, or Google Cloud, containerization with Docker, and orchestration with Kubernetes. DevOps practices ensure that applications are deployed reliably, monitored effectively, and updated seamlessly. This includes understanding version control with Git, automated testing, environment management, and monitoring application performance. Full stack developers should be familiar with deployment tools, cloud services, and how to implement proper logging, monitoring, and error handling in production environments.",
        order: 5
      }
    ],
    questions: [
      {
        question: "What does 'full stack' development refer to?",
        options: ["Only frontend development", "Only backend development", "Both frontend and backend development", "Only database development"],
        correctAnswer: "Both frontend and backend development",
        explanation: "Full stack development involves working on both the frontend (client-side) and backend (server-side) portions of web applications."
      },
      {
        question: "Which of the following is a popular frontend framework?",
        options: ["MySQL", "Express.js", "React", "MongoDB"],
        correctAnswer: "React",
        explanation: "React is a popular JavaScript library for building user interfaces, particularly for single-page applications."
      },
      {
        question: "What is the primary purpose of APIs in full stack development?",
        options: ["To style web pages", "To enable communication between frontend and backend", "To store data", "To create animations"],
        correctAnswer: "To enable communication between frontend and backend",
        explanation: "APIs (Application Programming Interfaces) allow the frontend and backend of an application to communicate and exchange data."
      }
    ]
  },
  {
    title: "Computer Networking Fundamentals",
    description: "Master the principles of computer networking, including protocols, network architecture, and communication systems that power the internet.",
    category: "Networking",
    difficulty: "Beginner",
    estimatedTime: 90,
    isPublished: true,
    lessons: [
      {
        title: "Introduction to Computer Networks",
        content: "Computer networking is the practice of connecting multiple computing devices to share resources, exchange data, and communicate with each other. Networks can range from small local area networks (LANs) connecting devices in a home or office to vast wide area networks (WANs) like the internet that span the globe. Understanding networking fundamentals is essential for anyone working in technology, as most modern applications and services rely on network connectivity. Networks enable everything from simple file sharing to complex distributed systems, cloud computing, and real-time communication. The field encompasses various technologies, protocols, and architectures that work together to create reliable, efficient, and secure communication systems that form the backbone of our digital world.",
        order: 1
      },
      {
        title: "Network Protocols and the OSI Model",
        content: "Network protocols are standardized rules and procedures that govern how devices communicate over a network. The Open Systems Interconnection (OSI) model provides a conceptual framework for understanding how different network protocols work together across seven layers: Physical, Data Link, Network, Transport, Session, Presentation, and Application. Each layer has specific responsibilities, from the physical transmission of data bits to the high-level application interfaces that users interact with. Understanding these layers helps network engineers troubleshoot problems, design efficient networks, and implement security measures. Key protocols include TCP/IP (Transmission Control Protocol/Internet Protocol), HTTP (HyperText Transfer Protocol), and many others that enable different types of network communication and services.",
        order: 2
      },
      {
        title: "IP Addressing and Subnetting",
        content: "IP (Internet Protocol) addressing is the system used to identify and locate devices on a network. IPv4 uses 32-bit addresses (like 192.168.1.1) while IPv6 uses 128-bit addresses to accommodate the growing number of internet-connected devices. Understanding IP addressing involves learning about network classes, subnet masks, and how to divide networks into smaller subnets for better organization and security. Subnetting allows network administrators to create logical network segments, control traffic flow, and implement security policies. This knowledge is crucial for network design, troubleshooting connectivity issues, and implementing proper network security measures that protect against unauthorized access and attacks.",
        order: 3
      },
      {
        title: "Network Infrastructure and Devices",
        content: "Network infrastructure consists of various hardware devices that enable communication between computers and other devices. Routers direct traffic between different networks, switches connect devices within a network, and access points provide wireless connectivity. Understanding these devices and their functions is essential for designing, implementing, and maintaining network infrastructure. Modern networks also include firewalls for security, load balancers for performance, and monitoring tools for management. Network administrators must understand how to configure these devices, troubleshoot connectivity issues, and ensure that networks can handle the traffic and security requirements of modern applications and services.",
        order: 4
      },
      {
        title: "Wireless Networking and Security",
        content: "Wireless networking has revolutionized how we connect to networks, enabling mobility and flexibility in computing. Wi-Fi technologies have evolved from basic connectivity to high-speed, secure wireless networks that support everything from simple internet access to complex enterprise applications. Understanding wireless networking involves learning about different Wi-Fi standards, frequency bands, signal propagation, and interference issues. Security is particularly important in wireless networks because signals can be intercepted by unauthorized users. This includes implementing proper encryption (WPA3), authentication methods, and network segmentation to protect sensitive data and prevent unauthorized access to network resources.",
        order: 5
      }
    ],
    questions: [
      {
        question: "What does LAN stand for?",
        options: ["Large Area Network", "Local Area Network", "Long Access Network", "Limited Area Network"],
        correctAnswer: "Local Area Network",
        explanation: "LAN (Local Area Network) is a network that connects devices within a limited geographical area, such as a home, office, or building."
      },
      {
        question: "Which protocol is the foundation of the internet?",
        options: ["HTTP", "FTP", "TCP/IP", "SMTP"],
        correctAnswer: "TCP/IP",
        explanation: "TCP/IP (Transmission Control Protocol/Internet Protocol) is the fundamental protocol suite that enables communication over the internet."
      },
      {
        question: "What is the primary function of a router?",
        options: ["To connect devices within a network", "To direct traffic between different networks", "To store data", "To provide wireless connectivity"],
        correctAnswer: "To direct traffic between different networks",
        explanation: "Routers are network devices that forward data packets between different networks, determining the best path for data to travel."
      }
    ]
  },
  {
    title: "Python Programming Fundamentals",
    description: "Master Python programming from basics to advanced concepts. Learn syntax, data structures, object-oriented programming, and build real-world applications.",
    category: "Programming",
    difficulty: "Beginner",
    estimatedTime: 150,
    isPublished: true,
    lessons: [
      {
        title: "Introduction to Python Programming",
        content: "Python is a versatile, high-level programming language known for its simplicity, readability, and extensive library ecosystem. Created by Guido van Rossum in 1991, Python has become one of the most popular programming languages in the world, used for web development, data science, artificial intelligence, automation, and more. Python's syntax is designed to be intuitive and easy to learn, making it an excellent choice for beginners while still being powerful enough for complex applications. The language emphasizes code readability through its use of whitespace and clear, English-like syntax. Python's extensive standard library and third-party packages make it possible to accomplish almost any programming task with minimal code, from simple scripts to complex machine learning models and web applications.",
        order: 1
      },
      {
        title: "Variables, Data Types, and Basic Operations",
        content: "Understanding variables and data types is fundamental to programming in any language. Python uses dynamic typing, meaning you don't need to declare variable types explicitly. The interpreter automatically determines the type based on the value assigned. Python supports various data types including integers, floats, strings, booleans, lists, tuples, dictionaries, and sets. Each data type has specific characteristics and methods that make them suitable for different programming tasks. Learning to work with these data types involves understanding how to create, manipulate, and transform data to solve programming problems. This includes string manipulation, mathematical operations, list comprehensions, and dictionary operations that form the foundation of Python programming.",
        order: 2
      },
      {
        title: "Control Structures and Functions",
        content: "Control structures allow programs to make decisions and repeat operations, making code more dynamic and efficient. Python provides if-else statements for conditional execution, for and while loops for iteration, and break and continue statements for loop control. Functions are reusable blocks of code that perform specific tasks, helping to organize code, reduce duplication, and make programs more maintainable. Understanding function definition, parameters, return values, and scope is crucial for writing clean, modular code. Python also supports lambda functions for simple operations and provides powerful built-in functions like map, filter, and reduce for functional programming approaches. Learning to design and implement functions effectively is a key skill that separates beginner programmers from more advanced ones.",
        order: 3
      },
      {
        title: "Object-Oriented Programming in Python",
        content: "Object-oriented programming (OOP) is a programming paradigm that organizes code into objects, which are instances of classes that contain both data (attributes) and behavior (methods). Python fully supports OOP concepts including classes, objects, inheritance, polymorphism, and encapsulation. Understanding OOP principles helps developers write more organized, reusable, and maintainable code. This includes learning how to define classes, create objects, implement inheritance hierarchies, and use special methods (dunder methods) to customize object behavior. Python's OOP features also include property decorators, class methods, static methods, and abstract base classes that provide powerful tools for creating sophisticated software architectures.",
        order: 4
      },
      {
        title: "File Handling and Exception Management",
        content: "Working with files is essential for most real-world applications, whether reading configuration files, processing data, or saving results. Python provides built-in functions and methods for file operations including opening, reading, writing, and closing files. Understanding different file modes, text vs binary files, and proper file handling practices is crucial for robust applications. Exception handling allows programs to gracefully handle errors and unexpected situations without crashing. Python's try-except-finally blocks provide comprehensive error handling capabilities, while custom exceptions allow developers to create specific error types for their applications. Learning to implement proper error handling and logging makes applications more reliable and easier to debug in production environments.",
        order: 5
      }
    ],
    questions: [
      {
        question: "What is Python primarily known for?",
        options: ["Speed", "Simplicity and readability", "Memory efficiency", "Low-level control"],
        correctAnswer: "Simplicity and readability",
        explanation: "Python is primarily known for its simple, readable syntax that makes it easy to learn and write clean, maintainable code."
      },
      {
        question: "What does OOP stand for in programming?",
        options: ["Object-Oriented Programming", "Only One Program", "Ordered Operations Protocol", "Output Optimization Process"],
        correctAnswer: "Object-Oriented Programming",
        explanation: "OOP (Object-Oriented Programming) is a programming paradigm that organizes code into objects containing both data and behavior."
      },
      {
        question: "Which Python data structure is mutable and ordered?",
        options: ["Tuple", "String", "List", "Set"],
        correctAnswer: "List",
        explanation: "Lists in Python are mutable (can be changed) and ordered (maintain the order of elements), making them versatile for many programming tasks."
      }
    ]
  },
  {
    title: "C++ Programming Fundamentals",
    description: "Master C++ programming from basic syntax to advanced concepts. Learn memory management, object-oriented programming, and build high-performance applications.",
    category: "Programming",
    difficulty: "Intermediate",
    estimatedTime: 200,
    isPublished: true,
    lessons: [
      {
        title: "Introduction to C++ Programming",
        content: "C++ is a powerful, general-purpose programming language that extends the C programming language with object-oriented features. Created by Bjarne Stroustrup in 1985, C++ is widely used for system programming, game development, embedded systems, and high-performance applications. C++ provides low-level memory management capabilities while supporting high-level abstractions, making it suitable for both system-level programming and application development. The language is known for its performance, efficiency, and flexibility, allowing programmers to write code that runs close to the hardware while maintaining readability and maintainability. Understanding C++ involves learning its syntax, memory management, object-oriented principles, and the Standard Template Library (STL) that provides powerful data structures and algorithms.",
        order: 1
      },
      {
        title: "Variables, Data Types, and Memory Management",
        content: "C++ is a statically-typed language, meaning variable types must be declared explicitly. The language supports fundamental data types including integers, floating-point numbers, characters, and booleans, as well as user-defined types through classes and structures. Understanding memory management is crucial in C++ because it provides direct control over memory allocation and deallocation. This includes learning about stack vs heap memory, dynamic memory allocation with new and delete operators, and the importance of proper memory management to prevent memory leaks and segmentation faults. C++ also supports pointers and references, which are powerful but require careful understanding to avoid common pitfalls and ensure program stability.",
        order: 2
      },
      {
        title: "Control Structures and Functions",
        content: "C++ provides comprehensive control structures including if-else statements, switch statements, and various loop constructs (for, while, do-while) for program flow control. Functions in C++ can be overloaded, allowing multiple functions with the same name but different parameters, and can have default parameters for flexibility. Understanding function prototypes, parameter passing mechanisms (by value, by reference, by pointer), and return types is essential for writing modular, reusable code. C++ also supports inline functions for performance optimization and recursive function calls for solving complex problems. Learning to design and implement functions effectively is crucial for creating maintainable, efficient C++ programs.",
        order: 3
      },
      {
        title: "Object-Oriented Programming in C++",
        content: "C++ was designed to support object-oriented programming, providing classes, objects, inheritance, polymorphism, and encapsulation. Classes define the structure and behavior of objects, while objects are instances of classes that contain data members and member functions. Inheritance allows classes to inherit properties and methods from other classes, creating hierarchical relationships and code reuse. Polymorphism enables objects of different types to be treated uniformly through virtual functions and function overriding. Understanding access specifiers (public, private, protected), constructors, destructors, and operator overloading is essential for effective object-oriented design in C++. These concepts enable developers to create complex, maintainable software systems.",
        order: 4
      },
      {
        title: "Advanced C++ Features and Best Practices",
        content: "Advanced C++ features include templates for generic programming, exception handling for error management, and the Standard Template Library (STL) for common data structures and algorithms. Templates allow writing code that works with different data types, while the STL provides containers like vectors, lists, and maps, along with algorithms for sorting, searching, and manipulating data. Understanding smart pointers, move semantics, and RAII (Resource Acquisition Is Initialization) principles helps write safer, more efficient code. Best practices include proper use of const correctness, avoiding memory leaks, following naming conventions, and writing self-documenting code. These advanced concepts and practices are essential for professional C++ development and creating high-quality, maintainable software.",
        order: 5
      }
    ],
    questions: [
      {
        question: "What is C++ primarily known for?",
        options: ["Simplicity", "Performance and efficiency", "Web development", "Database management"],
        correctAnswer: "Performance and efficiency",
        explanation: "C++ is primarily known for its high performance and efficiency, making it suitable for system programming and performance-critical applications."
      },
      {
        question: "What does OOP stand for in C++?",
        options: ["Object-Oriented Programming", "Only One Program", "Ordered Operations Protocol", "Output Optimization Process"],
        correctAnswer: "Object-Oriented Programming",
        explanation: "OOP (Object-Oriented Programming) is a programming paradigm that C++ supports through classes, objects, inheritance, and polymorphism."
      },
      {
        question: "What is the main advantage of C++ over other languages?",
        options: ["Easier syntax", "Better performance and memory control", "Simpler debugging", "More libraries"],
        correctAnswer: "Better performance and memory control",
        explanation: "C++ provides direct memory management and high performance, making it ideal for system programming and performance-critical applications."
      }
    ]
  }
];

const sampleCTFs = [
  {
    title: "Beginner Web Security CTF",
    description: "A beginner-friendly CTF focusing on web security fundamentals. Perfect for those starting their cybersecurity journey.",
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31'),
    isActive: true,
    maxParticipants: 100,
    currentParticipants: 25,
    tasks: [
      {
        title: "SQL Injection Basics",
        description: "Find the admin password using SQL injection. The login form is vulnerable to basic SQL injection attacks.",
        flag: "flag{sql_injection_101}",
        points: 100,
        category: "Web",
        difficulty: "Easy",
        hints: ["Try using ' OR '1'='1", "Check the source code for clues"],
        files: [
          {
            name: "login.php",
            url: "/files/login.php"
          }
        ]
      },
      {
        title: "XSS Challenge",
        description: "Execute a JavaScript alert to get the flag. The comment system is vulnerable to XSS.",
        flag: "flag{xss_alert_me}",
        points: 150,
        category: "Web",
        difficulty: "Medium",
        hints: ["Try <script>alert()</script>", "Check if the input is properly sanitized"]
      }
    ]
  },
  {
    title: "Crypto Challenge CTF",
    description: "Test your cryptography skills with various encryption and encoding challenges.",
    startDate: new Date('2024-02-01'),
    endDate: new Date('2024-11-30'),
    isActive: true,
    maxParticipants: 50,
    currentParticipants: 12,
    tasks: [
      {
        title: "Caesar Cipher",
        description: "Decode this message encrypted with a Caesar cipher: 'khoor zruog'",
        flag: "flag{hello_world}",
        points: 50,
        category: "Crypto",
        difficulty: "Easy",
        hints: ["Shift by 3 positions", "A becomes D, B becomes E, etc."]
      },
      {
        title: "Base64 Decode",
        description: "Decode this Base64 string: ZmxhZ3tiYXNlNjRfZGVjb2RlX21lfQ==",
        flag: "flag{base64_decode_me}",
        points: 75,
        category: "Crypto",
        difficulty: "Easy"
      }
    ]
  }
];

const sampleJobs = [
  {
    title: "Junior Security Analyst",
    company: "CyberDefense Inc.",
    description: "We are looking for a passionate Junior Security Analyst to join our growing security team. You will work on monitoring security events, analyzing threats, and implementing security measures.",
    requirements: [
      "Bachelor's degree in Computer Science or related field",
      "Basic knowledge of cybersecurity concepts",
      "Experience with security tools (SIEM, IDS/IPS)",
      "Strong analytical and problem-solving skills"
    ],
    responsibilities: [
      "Monitor security events and alerts",
      "Analyze potential security threats",
      "Assist in incident response procedures",
      "Document security findings and recommendations"
    ],
    location: "San Francisco, CA",
    salary: {
      min: 65000,
      max: 80000,
      currency: "USD"
    },
    employmentType: "Full-time",
    experienceLevel: "Entry",
    skills: ["Cybersecurity", "SIEM", "Network Security", "Incident Response"],
    isRemote: false,
    isActive: true,
    applicationDeadline: new Date('2024-06-30'),
    contactEmail: "hr@cyberdefense.com"
  },
  {
    title: "Penetration Tester",
    company: "SecureTest Solutions",
    description: "Join our elite penetration testing team and help organizations identify and fix security vulnerabilities. You'll conduct ethical hacking assessments and provide actionable security recommendations.",
    requirements: [
      "3+ years of experience in penetration testing",
      "Certifications: OSCP, CEH, or equivalent",
      "Proficiency in penetration testing tools (Metasploit, Burp Suite, Nmap)",
      "Knowledge of OWASP Top 10 and common vulnerabilities"
    ],
    responsibilities: [
      "Conduct penetration tests on web applications and networks",
      "Write detailed security assessment reports",
      "Provide remediation recommendations",
      "Stay updated with latest security threats and techniques"
    ],
    location: "Remote",
    salary: {
      min: 90000,
      max: 120000,
      currency: "USD"
    },
    employmentType: "Full-time",
    experienceLevel: "Mid",
    skills: ["Penetration Testing", "Ethical Hacking", "OWASP", "Metasploit", "Burp Suite"],
    isRemote: true,
    isActive: true,
    applicationDeadline: new Date('2024-07-15'),
    contactEmail: "careers@securetest.com"
  },
  {
    title: "Security Engineer Intern",
    company: "TechCorp Security",
    description: "Gain hands-on experience in cybersecurity as a Security Engineer Intern. Work with our security team on real-world projects and learn industry best practices.",
    requirements: [
      "Currently pursuing Computer Science or Cybersecurity degree",
      "Basic understanding of networking and operating systems",
      "Strong interest in cybersecurity",
      "Good communication skills"
    ],
    responsibilities: [
      "Assist in security assessments and audits",
      "Learn and use security tools and technologies",
      "Participate in security awareness training development",
      "Support the security team with various projects"
    ],
    location: "Austin, TX",
    salary: {
      min: 20,
      max: 25,
      currency: "USD"
    },
    employmentType: "Internship",
    experienceLevel: "Entry",
    skills: ["Cybersecurity", "Networking", "Linux", "Python"],
    isRemote: false,
    isActive: true,
    applicationDeadline: new Date('2024-05-31'),
    contactEmail: "internships@techcorp.com"
  }
];

// Seed function
const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/skillbuddy');
    console.log('Connected to MongoDB');

    // Clear existing data
    await Module.deleteMany({});
    await CTF.deleteMany({});
    await Job.deleteMany({});
    console.log('Cleared existing data');

    // Insert sample data
    const modules = await Module.insertMany(sampleModules);
    const ctfs = await CTF.insertMany(sampleCTFs);
    const jobs = await Job.insertMany(sampleJobs);

    console.log(`✅ Seeded database successfully!`);
    console.log(`📚 Modules: ${modules.length}`);
    console.log(`🏆 CTFs: ${ctfs.length}`);
    console.log(`💼 Jobs: ${jobs.length}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed function
seedDatabase();

