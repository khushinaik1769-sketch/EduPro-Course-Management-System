
const mongoose = require("mongoose");
require("dotenv").config();

const Course = require("./models/Course");
const User = require("./models/User");

// ========================================
// 20 COURSES - DIFFERENT TECHNOLOGY FIELDS
// ========================================

const courses = [
  // WEB DEVELOPMENT
  {
    title: "HTML & CSS Complete Course",
    category: "Web Development",
    description: "Learn HTML5, CSS3, Flexbox, Grid, responsive design and build modern websites.",
    price: 499,
    duration: "4 Weeks",
    level: "Beginner",
    topics: ["HTML Fundamentals", "CSS Styling and Layouts", "Responsive Website Development"],
  },
  {
    title: "JavaScript from Beginner to Advanced",
    category: "Web Development",
    description: "Master JavaScript, ES6, DOM manipulation, promises and asynchronous programming.",
    price: 799,
    duration: "6 Weeks",
    level: "Beginner",
    topics: ["JavaScript Basics", "ES6 and Advanced JavaScript", "DOM and Async Programming"],
  },
  {
    title: "React.js Masterclass",
    category: "Web Development",
    description: "Learn React components, props, hooks, routing and state management.",
    price: 999,
    duration: "6 Weeks",
    level: "Intermediate",
    topics: ["React Fundamentals", "React Hooks and State", "React Project Development"],
  },
  {
    title: "Node.js and Express.js",
    category: "Web Development",
    description: "Learn backend development, REST APIs, middleware and authentication.",
    price: 899,
    duration: "5 Weeks",
    level: "Intermediate",
    topics: ["Node.js Fundamentals", "Express and REST APIs", "Authentication and Backend Project"],
  },
  {
    title: "Complete MERN Stack Development",
    category: "Web Development",
    description: "Build full-stack applications using MongoDB, Express, React and Node.js.",
    price: 1499,
    duration: "10 Weeks",
    level: "Advanced",
    topics: ["React Frontend", "Node.js and MongoDB Backend", "Full Stack Application"],
  },

  // PROGRAMMING
  {
    title: "Java Programming",
    category: "Programming",
    description: "Learn Java fundamentals, OOP, exception handling and collections.",
    price: 699,
    duration: "6 Weeks",
    level: "Beginner",
    topics: ["Java Fundamentals", "Object Oriented Programming", "Collections and Exception Handling"],
  },
  {
    title: "Python Programming",
    category: "Programming",
    description: "Learn Python syntax, functions, data structures, OOP and practical programming.",
    price: 599,
    duration: "5 Weeks",
    level: "Beginner",
    topics: ["Python Basics", "Functions and Data Structures", "OOP and Python Projects"],
  },
  {
    title: "C Programming",
    category: "Programming",
    description: "Understand C programming, loops, arrays, pointers and functions.",
    price: 399,
    duration: "4 Weeks",
    level: "Beginner",
    topics: ["C Fundamentals", "Arrays and Functions", "Pointers and Structures"],
  },
  {
    title: "C++ Programming",
    category: "Programming",
    description: "Learn C++ programming, OOP concepts, STL and problem solving.",
    price: 599,
    duration: "5 Weeks",
    level: "Intermediate",
    topics: ["C++ Fundamentals", "OOP in C++", "STL and Problem Solving"],
  },
  {
    title: "Data Structures and Algorithms",
    category: "Programming",
    description: "Practice arrays, strings, linked lists, stacks, queues, trees and graphs.",
    price: 999,
    duration: "8 Weeks",
    level: "Advanced",
    topics: ["Arrays and Linked Lists", "Stacks, Queues and Trees", "Graphs and Algorithms"],
  },

  // CLOUD COMPUTING
  {
    title: "AWS Cloud Practitioner",
    category: "Cloud Computing",
    description: "Understand cloud computing, AWS services, IAM, storage and cloud security.",
    price: 899,
    duration: "5 Weeks",
    level: "Beginner",
    topics: ["Cloud Computing Fundamentals", "AWS Core Services", "IAM and Cloud Security"],
  },
  {
    title: "AWS Solutions Architect",
    category: "Cloud Computing",
    description: "Learn AWS architecture, EC2, VPC, S3, databases and scalable cloud systems.",
    price: 1499,
    duration: "8 Weeks",
    level: "Advanced",
    topics: ["AWS Architecture", "Networking and Storage", "Scalable Cloud Architecture"],
  },
  {
    title: "Microsoft Azure Fundamentals",
    category: "Cloud Computing",
    description: "Explore Azure services, virtual machines, networking and cloud governance.",
    price: 899,
    duration: "5 Weeks",
    level: "Beginner",
    topics: ["Azure Fundamentals", "Compute and Networking", "Storage and Governance"],
  },

  // DEVOPS
  {
    title: "Docker and Kubernetes",
    category: "DevOps",
    description: "Learn Docker containers, images, Kubernetes architecture and deployments.",
    price: 1199,
    duration: "6 Weeks",
    level: "Intermediate",
    topics: ["Docker Fundamentals", "Images and Containers", "Kubernetes Deployment"],
  },
  {
    title: "DevOps Engineering",
    category: "DevOps",
    description: "Understand Git, CI/CD pipelines, Jenkins, automation and deployment.",
    price: 1299,
    duration: "8 Weeks",
    level: "Advanced",
    topics: ["Git and CI/CD", "Jenkins and Automation", "Deployment and Monitoring"],
  },

  // DATA SCIENCE AND AI
  {
    title: "Data Science with Python",
    category: "Data Science",
    description: "Learn NumPy, Pandas, data analysis and visualization using Python.",
    price: 1199,
    duration: "8 Weeks",
    level: "Intermediate",
    topics: ["Python for Data Science", "Data Analysis with Pandas", "Data Visualization"],
  },
  {
    title: "Machine Learning",
    category: "Artificial Intelligence",
    description: "Study supervised learning, unsupervised learning and model evaluation.",
    price: 1499,
    duration: "8 Weeks",
    level: "Advanced",
    topics: ["Machine Learning Fundamentals", "Learning Algorithms", "Model Evaluation"],
  },
  {
    title: "Artificial Intelligence and Generative AI",
    category: "Artificial Intelligence",
    description: "Explore AI fundamentals, neural networks, generative AI and large language models.",
    price: 1599,
    duration: "8 Weeks",
    level: "Intermediate",
    topics: ["AI Fundamentals", "Generative AI and LLMs", "Practical AI Applications"],
  },

  // DATABASE
  {
    title: "SQL and MySQL Database",
    category: "Database",
    description: "Learn SQL queries, joins, subqueries, constraints and database design.",
    price: 599,
    duration: "5 Weeks",
    level: "Beginner",
    topics: ["SQL Fundamentals", "Joins and Subqueries", "Database Design"],
  },
  {
    title: "MongoDB Complete Course",
    category: "Database",
    description: "Master NoSQL, MongoDB CRUD operations, query operators and aggregation.",
    price: 799,
    duration: "5 Weeks",
    level: "Intermediate",
    topics: ["MongoDB Fundamentals", "CRUD and Query Operators", "Aggregation"],
  },
];

// ========================================
// CREATE MODULES AND SAMPLE LESSONS
// ========================================

function createModules(topics) {
  return topics.map((topic, index) => ({
    title: `Module ${index + 1}: ${topic}`,
    lessons: [
      {
        title: `${topic} - Concepts and Fundamentals`,
        description: `Learn the important concepts of ${topic}.`,
        videoUrl: "",
        order: 1,
      },
      {
        title: `${topic} - Practical Examples`,
        description: `Practice ${topic} with examples and exercises.`,
        videoUrl: "",
        order: 2,
      },
    ],
  }));
}

// ========================================
// SEED COURSES INTO MONGODB
// ========================================

async function seedCourses() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from backend .env file.");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected Successfully!");

    // Find existing instructor
    const instructor = await User.findOne({
      role: "instructor",
    });

    if (!instructor) {
      throw new Error(
        "No instructor found. Please create an Instructor account first."
      );
    }

    console.log("Instructor found:", instructor.email || instructor._id);

    let added = 0;
    let updated = 0;

    for (const item of courses) {
      const { topics, ...courseData } = item;

      const coursePayload = {
        ...courseData,
        instructor: instructor._id,
        modules: createModules(topics),
        lessons: [],
        thumbnail: "",
        enrolledStudents: 0,
        revenue: 0,
      };

      const existingCourse = await Course.findOne({
        title: courseData.title,
      });

      if (existingCourse) {
        await Course.findByIdAndUpdate(
          existingCourse._id,
          { $set: coursePayload },
          { runValidators: true }
        );

        updated++;
        console.log("Updated:", courseData.title);
      } else {
        await Course.create(coursePayload);

        added++;
        console.log("Added:", courseData.title);
      }
    }

    console.log("\n================================");
    console.log("EDUPRO COURSE SEEDING COMPLETED");
    console.log("================================");
    console.log("New courses added:", added);
    console.log("Existing courses updated:", updated);
    console.log("Total courses in database:", await Course.countDocuments());
    console.log("================================");
  } catch (error) {
    console.error("\nCOURSE SEEDING FAILED:");
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected.");
  }
}

seedCourses();
