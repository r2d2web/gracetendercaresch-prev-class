const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const app = express();
const PORT = 5000;

// Dummy user data
const users = {
  "user1": {
    name: "David Ansong Kwakye",
    password: "1234",
    info: "David's dashboard info",
    image: "images/alice.png",
    showExtraDiv: true,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: ["images/1.jpg", "images/2.jpg", "images/3.jpg"],
      term2: ["images/4.jpg", "images/4.jpg"],
      term3: ["images/5.jpg", "images/6.jpg"]
    },
    customHTML: {
      term1: `
        <h2>TERMINAL REPORT</h2>
      <p><b>Student Name:</b> name | <!-- Removed index --> <b>Class:</b> class</p>
      <p><b>Attendance:</b> attendance | <b>Roll:</b> roll | <b>Term:</b> term | <b>Year:</b> year</p>
      <p><b>House:</b> house | <b>Position:</b> position | <b>Promoted To:</b> p</p>
      <p><b>Vacation Date:</b> v date | <b>Reopen Date:</b> r date</p>

      <table>
        <tr><th>Subject</th><th>Class Score (30%)</th><th>Exam Score (70%)</th><th>Total</th><th>Grade</th><th>Remarks</th><th>Teacher</th></tr><tr>
        <td>rme</td>
        <td>10</td>
        <td>10</td>
        <td>20</td>
        <td>F</td>
        <td>WEAK</td>
        <td>grace</td>
      </tr><tr>
        <td>subject</td>
        <td>10</td>
        <td>20</td>
        <td>30</td>
        <td>F</td>
        <td>WEAK</td>
        <td>teacher</td>
      </tr></table>
      <h4>Performance Analysis</h4>
      <p><b>Cumulated Score:</b> 50 | <b>Best Grade:</b> F | <b>Worst Grade:</b> F</p>
      <p><b>Interest:</b> interest | <b>Class Teacher's Remark:</b> remarks | <b>HOD's Remark:</b> bad</p>
    </div>
      `,
      term2: `<div class="announcement"><h3>Midterm Updates</h3><p>Be prepared for exams in Week 6.</p></div>`,
      term3: `<div class="announcement"><h3>Final Term Notice</h3><p>Submit all projects before July 28th.</p></div>`
    }
  },
  "user2": {
    name: "Bob",
    password: "1234",
    info: "Bob's secret data",
    image: "images/bob.jpg",
    showExtraDiv: false,
    links: [],
    gallery: {
      term1: ["images/bob1.jpg"],
      term2: ["images/bob2.jpg"],
      term3: ["images/bob3.jpg"]
    },
    customHTML: {
      term1: `<div class="announcement"><h3>Hi Bob!</h3><p>Keep up with your reading.</p></div>`,
      term2: `<div class="announcement"><h3>Progress Review</h3><p>Check your performance reports.</p></div>`,
      term3: `<div class="announcement"><h3>Final Push</h3><p>Don't miss the graduation form deadline.</p></div>`
    }
  },
  // Little Daisy
  "LD01": {
    name: "Prince Attigah",
    password: "0592028692",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: ["images/Unpublished_bills.png", "images/Unpublished_results.png"],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "LD02": {
    name: "Patrick Adu-Twum",
    password: "0535828974",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "LD03": {
    name: "Jephthah M. Amuzu",
    password: "0591588144",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "LD04": {
    name: "Patrick Narh",
    password: "0545124034",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "LD05": {
    name: "Nashera Taheru",
    password: "0242770399",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "LD06": {
    name: "Yaw Owusu Antwi",
    password: "0534795556",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "LD07": {
    name: "Bravery Agbodzi",
    password: "0246849824",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "LD08": {
    name: "Nathan Baffour Andoh",
    password: "0502761534",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "LD09": {
    name: "Ethan Barimah Andoh",
    password: "0502761534",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "LD10": {
    name: "Obrempong Malcom Adu-Odei",
    password: "0242373166",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  //Rose
  "R01": {
    name: "Kelvin Asante",
    password: "0242580593",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R02": {
    name: "Manasseh Cann",
    password: "0532717130",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R03": {
    name: "Ezra Boateng",
    password: "0246796827",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R04": {
    name: "Kelvin Obeng",
    password: "0542838878",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R05": {
    name: "Demian Sapak",
    password: "0553399612",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R06": {
    name: "Nora Asabea Agyei",
    password: "0247631058",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R07": {
    name: "Elijah Gbologah",
    password: "0548725933",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R08": {
    name: "Amen Tsikata",
    password: "0246949804",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R09": {
    name: "Rayden A. Paintsil",
    password: "0249667129",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R10": {
    name: "Kezia Atingah",
    password: "0549329144 ",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R11": {
    name: "Catherine Agudey",
    password: "0257837111",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R12": {
    name: "Sherifa Apoga",
    password: "0533225086",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R13": {
    name: "Sherif Apoga",
    password: "0533225086",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R14": {
    name: "Joana Sackey",
    password: "0243921534",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R15": {
    name: "Perfect Nazarh",
    password: "0246922027",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R16": {
    name: "Owusua Antwi",
    password: "0534795556",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R17": {
    name: "Miracle Eyram Doe",
    password: "0243564438",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R19": {
    name: "Majesty Kponsu",
    password: "0532894665",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R20": {
    name: "Yaw Adom Okyere",
    password: "0553787819",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R21": {
    name: "Kofi Owusu Poku",
    password: "0552050193",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R22": {
    name: "Ida Mohammed",
    password: "0596800640",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "R23": {
    name: "Pearl Ama Aseye Aduna",
    password: "0247419242",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  //Lily
  "L01": {
    name: "Jasper Kojo Aidoo",
    password: "0243760205",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "L02": {
    name: "Jonel Aseda Asante",
    password: "0246387638",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "L03": {
    name: "Obrempong O. Agyei",
    password: "0257136891",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "L04": {
    name: "Samuel Sono",
    password: "0597527425",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "L05": {
    name: "Adom Safo George",
    password: "0558850857",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "L06": {
    name: "Sally Ann Attigah",
    password: "0592028692",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "L07": {
    name: "Tenacious Agbodzi",
    password: "0246849824",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "L08": {
    name: "Blessing Kuma",
    password: "0257251006",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "L09": {
    name: "Godfred Hammond",
    password: "0249797540",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  //Tulip
  "T01": {
    name: "Asante A. Jeffery",
    password: "0242580593",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T02": {
    name: "Ashiatey Ivan",
    password: "0593531020",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T03": {
    name: "Ayeh K. Richmond",
    password: "0248180961",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T04": {
    name: "Apoga Majid",
    password: "0533225086",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T05": {
    name: "Atinga Elisha",
    password: "0549329144",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T06": {
    name: "Battongbie Ramzy",
    password: "0558583897",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T07": {
    name: "Duah O. Kofi",
    password: "0552050193",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T08": {
    name: "Kpogo M. Richard",
    password: "0531442644",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T09": {
    name: "Okyere N. Kwame",
    password: "0553787819",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T10": {
    name: "Solagah Daniel",
    password: "0546897380",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T11": {
    name: "Tahiru Takiyudeen",
    password: "0242770309",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T12": {
    name: "Williamson Q. Hubert",
    password: "0244878582",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T13": {
    name: "Shaibu Yusif",
    password: "0597007496",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T14": {
    name: "Agbenyo K. Mildred",
    password: "0246973816",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T15": {
    name: "Ansah O. Adom",
    password: "0597043020",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T16": {
    name: "Appiah M. Victoria",
    password: "0544762108",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T17": {
    name: "Galley Miracle",
    password: "0532542217",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T18": {
    name: "Nyarko O. Kelsy",
    password: "0530046460",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T19": {
    name: "Nyira Josephine",
    password: "0537424599",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T20": {
    name: "Segbedzi Eyram",
    password: "0242042455",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T21": {
    name: "Sewodo Grace",
    password: "0592000937",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T22": {
    name: "Tawiah D. Abigail",
    password: "0248421948",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T23": {
    name: "Vorsah G. Deandra",
    password: "0554227373",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T24": {
    name: "Abubakar S. Adiza",
    password: "0548954438",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T25": {
    name: "Nazarh Pritta",
    password: "0246922027",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T26": {
    name: "Iddrisu Hamdiya",
    password: "0249287248",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "T27": {
    name: "Tsikata Praise",
    password: "0246949804",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  //Sunflower
  "S01": {
    name: "Ansah Ephraim",
    password: "0244580876",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S02": {
    name: "Awaatey Albert",
    password: "0556311774",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S03": {
    name: "Awine Miracle",
    password: "0548952383",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S04": {
    name: "Boateng D. Jaiden",
    password: "0246796827",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S05": {
    name: "Fuseini Ahmed",
    password: "0244456873",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S06": {
    name: "Ohene Nyame",
    password: "0246789885",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S07": {
    name: "Tetteh Gyekye Alvin",
    password: "0244784795",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S08": {
    name: "Tiekora Jean-Mael",
    password: "0540944609",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S09": {
    name: "Tiekora Marc-Enel",
    password: "0540944609",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S10": {
    name: "Moses Ayi",
    password: "0551899546",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S11": {
    name: "Asirifi Jeremiah",
    password: "0545179632",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S12": {
    name: "Okyere Carol",
    password: "0244243451",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S13": {
    name: "Wiafe D. M. Malakai",
    password: "0244909163",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S14": {
    name: "Aglanu Aseye Esther",
    password: "0209131211",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S15": {
    name: "Ana Rashatu",
    password: "0530948103",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S16": {
    name: "Annan Elsie",
    password: "0591865624",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S17": {
    name: "Amankwah Princess",
    password: "0597126885",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S18": {
    name: "Ayitey Catherine",
    password: "0277225237",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S19": {
    name: "Fuseini Zara",
    password: "0554353395",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S20": {
    name: "Gyan Effah Lilian",
    password: "0240807009",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S21": {
    name: "Afia G. O. Bamfo",
    password: "0555379868",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S22": {
    name: "Ama O. Antwi",
    password: "0552200426",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S23": {
    name: "Avinger Eyelet",
    password: "0541980469",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S24": {
    name: "Emahi Grace",
    password: "0548954438",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "S25": {
    name: "Essien Esme B.",
    password: "0540944609",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  //Cactus
  "0101": {
    name: "Agyekum Kesse Yaw",
    password: "0244579145",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0102": {
    name: "Asante Michael",
    password: "0243350736",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0103": {
    name: "Debrah Abayie Samuel",
    password: "0543562486",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0104": {
    name: "Jason Kobbina Nyamekye",
    password: "0559315192",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0105": {
    name: "Eklu Justice",
    password: "0240646041",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0106": {
    name: "Oti Entsie Obed",
    password: "0543467521",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0107": {
    name: "Osei Ebenezer",
    password: "0543543601",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0108": {
    name: "Sackey A. Jeromy",
    password: "0243921534",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0109": {
    name: "Tahiru Sakiru",
    password: "0242770399",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0110": {
    name: "Vorsah Dean",
    password: "0554227373",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0111": {
    name: "Xorlali Emmanuel",
    password: "0249369599",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0112": {
    name: "Abodzi Patience",
    password: "0547831028",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0113": {
    name: "Acquaye Gloria",
    password: "0247336610",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0114": {
    name: "Adofoa Nyamedo",
    password: "0242828938",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0115": {
    name: "Adzah Elorm Havilla",
    password: "0548423130",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0116": {
    name: "Adjei A. Theodora",
    password: "0241415750",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0117": {
    name: "Andoh Paintsil Vanessa",
    password: "0249067129",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0118": {
    name: "Arthur G. Joycelyn",
    password: "0249408475",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0119": {
    name: "Asomani A. Erica",
    password: "0549482502",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0120": {
    name: "Dzissu Irene",
    password: "0533361751",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0121": {
    name: "Effah A. Asenteda",
    password: "0241772176",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0122": {
    name: "Klutse Abigail",
    password: "0244594626",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0123": {
    name: "Ntiamoah Blessing",
    password: "0244317568",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0124": {
    name: "Sapak Peggy",
    password: "0553399612",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0125": {
    name: "Nazarh Perpetual",
    password: "0246922027",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  //Marigold
  "0201": {
    name: "Rayan Apoga",
    password: "0242744036",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0202": {
    name: "Abraham E. Solaga",
    password: "0546897380",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0203": {
    name: "Godfred Sakpa",
    password: "0559016877",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0204": {
    name: "Herbert Williamson",
    password: "0244878582",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0205": {
    name: "Jehoshaphat Norvor",
    password: "0244906854",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0206": {
    name: "Emmanuel Frimpong",
    password: "0242580593",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0207": {
    name: "Benjamin Ennin",
    password: "0242559295",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0208": {
    name: "Jesse N. Osei",
    password: "0242676182",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0209": {
    name: "Prince Asante",
    password: "0249771485",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0210": {
    name: "Prince Nyarko",
    password: "0599020869",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0211": {
    name: "Reginald B. Oware",
    password: "0244669051",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0212": {
    name: "Isaac Owusu",
    password: "0540887547",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0213": {
    name: "Sumaiya Mohammed",
    password: "0596800640",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0214": {
    name: "Mary Kposu",
    password: "0599457910",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0215": {
    name: "Martha Kposu",
    password: "0599457910",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0216": {
    name: "Albright Darkwaa",
    password: "0536260163",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0217": {
    name: "Spendilove S. D. Owusu",
    password: "0243567731",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0218": {
    name: "Abena Pokua Okyere",
    password: "0553787819",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0219": {
    name: "Maud K. Agbenyo",
    password: "0246973816",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0221": {
    name: "Neria Opoku",
    password: "0242647485",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0222": {
    name: "Wilhelmina Mawutor Kpogo",
    password: "0531442644",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0223": {
    name: "Gifty Y. Okyere",
    password: "0247937993",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0224": {
    name: "Vicentia Alordzi",
    password: "0551836497",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0225": {
    name: "Phylis Asorgba",
    password: "0256876950",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0226": {
    name: "Bridget Adubofour",
    password: "0242150146",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0227": {
    name: "Getrude N. T. Kessewaa",
    password: "0597527425",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  // Rosemary
  "0301": {
    name: "Agbodzi Courage",
    password: "0547831028",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0302": {
    name: "Angabey Michael",
    password: "0242621164",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0303": {
    name: "Asomani K. Enock",
    password: "0549482502",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0304": {
    name: "Appau B. Samuel",
    password: "0548352022",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0305": {
    name: "Boateng N. Y. Malvin",
    password: "0257102038",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0306": {
    name: "Klutse Daniel",
    password: "0244594626",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0307": {
    name: "Mohammed S. Maltiti",
    password: "0245777922",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0308": {
    name: "Obeng Bright",
    password: "0542838878",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0309": {
    name: "Obiri Joseph",
    password: "0245199089",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0310": {
    name: "Sapak Divine",
    password: "0553399612",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0311": {
    name: "Sackey Jason",
    password: "0243921534",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0312": {
    name: "Yusif Muzamiru",
    password: "0243657307",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0313": {
    name: "Aidoo Chantel",
    password: "0242870690",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0314": {
    name: "Atinga Joyce",
    password: "0549329144",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0315": {
    name: "Atinga Joycelyn",
    password: "0549329144",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0316": {
    name: "Awine Chelsea",
    password: "0244372748",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0317": {
    name: "Ayitey D. Miriam",
    password: "0277225237",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0318": {
    name: "Kposu Mabel",
    password: "0599457910",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0319": {
    name: "Ntiamoah Precious",
    password: "0244317586",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0320": {
    name: "Okyere S. Abena",
    password: "0553787819",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0321": {
    name: "Osei Grace",
    password: "0549224142",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0322": {
    name: "Sadik S. Mariam",
    password: "0246693511",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0323": {
    name: "Tawiah P. Benedicta",
    password: "0248421948",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0324": {
    name: "Yahaya Hajara",
    password: "0243817570",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0325": {
    name: "Zakaria Samira",
    password: "0244874198",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0326": {
    name: "Joseph Tetteh",
    password: "0246306747",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  // Daffodils
  "0401": {
    name: "Nketiah Anderson",
    password: "0553510085",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0402": {
    name: "Rachael Nyarko Osei",
    password: "0549224142",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0403": {
    name: "Iliham Fusseini",
    password: "0532810127",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0404": {
    name: "Michelle Dufie",
    password: "0548205225",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0405": {
    name: "Sadia Moses Apoga",
    password: "0533225086",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0406": {
    name: "Getrude Ohenewaa",
    password: "0247464852",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0407": {
    name: "Anna Essien Akuba",
    password: "0540944609",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0408": {
    name: "Gyan Nyira",
    password: "0242302162",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0409": {
    name: "Theophilus Awine",
    password: "0244372748",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0410": {
    name: "Michael Brainah",
    password: "0548954438",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0411": {
    name: "Isaac Nyame",
    password: "0550448079",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0412": {
    name: "Elvis Asante",
    password: "0558712715",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0413": {
    name: "Beatrice Ayidaana",
    password: "0543234803",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0414": {
    name: "Hannah Atinga",
    password: "0549329144",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0415": {
    name: "Eliana Opoku",
    password: "0245113762",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0416": {
    name: "Nhyira Odjam B.",
    password: "0240708472",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0417": {
    name: "Chief Samuel Odoku",
    password: "0243654265",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0418": {
    name: "Samuel Agyekum",
    password: "0243906000",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0419": {
    name: "Mensah Stanley",
    password: "0543108626",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0420": {
    name: "Ali Mohammed",
    password: "0597007496",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0421": {
    name: "Calvert Boakye",
    password: "0244092959",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0422": {
    name: "Solaga William",
    password: "0545551466",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0423": {
    name: "Ewurama Achiaa",
    password: "0552050193",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0424": {
    name: "Emmanuel Asante",
    password: "0599083030",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0425": {
    name: "Divine Tetteh",
    password: "0246306747",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  // Jasmine
  "0501": {
    name: "Doh Godsway",
    password: "0535898552",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0502": {
    name: "Okyere Akosua",
    password: "0242549003",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0503": {
    name: "Acheampong Clifford",
    password: "0546133718",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0504": {
    name: "Awine Vicent",
    password: "0548952383",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0505": {
    name: "Mohammed Bashiru",
    password: "0551655891",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0506": {
    name: "Obiri Abigail",
    password: "0244448114",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0507": {
    name: "Kpogo Erica",
    password: "0531442644",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0508": {
    name: "Acheampong David",
    password: "0599678668",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0509": {
    name: "Obeng Samuella",
    password: "0542838878",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0510": {
    name: "Amankwah Justice",
    password: "0597126885",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0511": {
    name: "Shaibu Saani",
    password: "0597007496",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0512": {
    name: "Fuseini Wadudu",
    password: "0554353349",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0513": {
    name: "Asante Godfred",
    password: "0599083030",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0514": {
    name: "Appau Martin",
    password: "0241415750",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0515": {
    name: "Opoku Desmond",
    password: "0241261746",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0516": {
    name: "Battonbie Rashadia",
    password: "0558583897",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0517": {
    name: "Asante Jacqueline",
    password: "0249771485",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0518": {
    name: "Oti K. Nathaniel",
    password: "0543467521",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0519": {
    name: "Tahiru Faisal",
    password: "0242770399",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0520": {
    name: "Boamah Ransford",
    password: "0548205225",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0521": {
    name: "Kekeli Angel Ayitey",
    password: "0277225237",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  // Carnation
  "0601": {
    name: "Carlin Ollennu",
    password: "0553645909",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0602": {
    name: "Phillip Ahenkora",
    password: "0246387638",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0603": {
    name: "Cadman Tandoh",
    password: "0246406744",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0604": {
    name: "Ebenezer Debrah",
    password: "0277198840",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0605": {
    name: "Annette Appiah",
    password: "0544762108",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0606": {
    name: "Osei Princess",
    password: "0558058948",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0607": {
    name: "Yvonne Frimpong",
    password: "0240118767",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0608": {
    name: "Adzah Emmanuel",
    password: "0548423130",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0609": {
    name: "Emmanuella Ntiamoah",
    password: "0244317568",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0610": {
    name: "Emmanuel Afum",
    password: "0591588271",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0611": {
    name: "Harpoch Aidoo",
    password: "0545118686",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0612": {
    name: "Kafui Boakye Gloria",
    password: "0243350736",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0613": {
    name: "Patience Ennin",
    password: "0242559295",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  // Morning Golry
  "0701": {
    name: "Selorm Cosmos",
    password: "0534307043",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0702": {
    name: "Emmanuel Owusu",
    password: "0241415750",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0703": {
    name: "Samuel Ansah",
    password: "0277698080",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0704": {
    name: "Esther Antiere",
    password: "0243657307",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0705": {
    name: "Francisca Nyarko",
    password: "0243906000",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0706": {
    name: "Joseph Osei",
    password: "0242580593",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0707": {
    name: "Harriet Williamson",
    password: "0244878582",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  // Camellia
  "0801": {
    name: "David Obiri",
    password: "0244448114",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0802": {
    name: "Edmond Doh",
    password: "0535898552",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0803": {
    name: "Robert Mensah",
    password: "0543108626",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
  "0804": {
    name: "Andy Kpogo",
    password: "0531442644",
    info: "",
    image: "images/profiles/no_image.png",
    showExtraDiv: false,
    links: [
      { label: "My Profile", url: "https://example.com/1" },
      { label: "Grades", url: "https://example.com/2" },
      { label: "Timetable", url: "https://example.com/3" },
      { label: "Assignments", url: "https://example.com/4" },
      { label: "Library", url: "https://example.com/5" },
      { label: "Course Materials", url: "https://example.com/6" },
      { label: "Past Questions", url: "https://example.com/7" },
      { label: "Forum", url: "https://example.com/8" },
      { label: "Notice Board", url: "https://example.com/9" },
      { label: "Results", url: "https://example.com/10" },
      { label: "Payments", url: "https://example.com/11" },
      { label: "Help Center", url: "https://example.com/12" },
      { label: "Settings", url: "https://example.com/13" },
      { label: "Feedback", url: "https://example.com/14" },
      { label: "Logout", url: "https://example.com/15" },
      { label: "Dondo", url: "https://example.com/15" }
    ],
    gallery: {
      term1: [""],
      term2: [""],
      term3: [""]
    },
    customHTML: {
      term1: ``,
      term2: ``,
      term3: ``
    }
  },
};

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({ secret: 'secret-key', resave: false, saveUninitialized: true }));
app.use(express.static('public'));

// Login Handler
app.post('/login', (req, res) => {
  const username = String(req.body.username).trim();
  const password = req.body.password;
  const user = users[username];

  if (user && user.password === password) {
    req.session.user = username;
    res.redirect('/dashboard');
  } else {
    res.send('Invalid username or password');
  }
});

// Dashboard
app.get('/dashboard', (req, res) => {
  const username = req.session.user;
  if (!username || !users[username]) {
    return res.redirect('/login.html');
  }

  const user = users[username];
  const term = req.query.term || 'term2';
  const termGallery = user.gallery[term] || [];
  const customHTML = user.customHTML && user.customHTML[term] ? user.customHTML[term] : '';

  res.send(`
  <!DOCTYPE html>
  <html>
  <head>
    <title>Dashboard</title>
    <link rel="stylesheet" href="style.css">
    <link rel="icon" type="image/jpg" href="images/favicon.png">
    <style>
      .announcement {
        background-color: #eef;
        padding: 15px;
        margin-top: 20px;
        border-left: 5px solid #33a;
        border-radius: 8px;
      }
      .custom-html {
        margin-top: 20px;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <img src="${user.image}" alt="${user.name}" class="profile-img">
      <h1><b>${user.name}</b></h1>
      <p>${user.info}</p>

      <div class="buttons">
        <a href="/dashboard?term=term1" class="${term === 'term1' ? 'active' : ''}">Term1</a>
        <a href="/dashboard?term=term2" class="${term === 'term2' ? 'active' : ''}">Term2</a>
        <a href="/dashboard?term=term3" class="${term === 'term3' ? 'active' : ''}">Term3</a>
      </div>

      <div class="gallery">
        ${
          termGallery.length > 0
            ? termGallery.map(img => `<img src="${img}" alt="Gallery Image">`).join('')
            : '<p>No images available for this term.</p>'
        }
      </div>

      <div class="custom-html">
        ${customHTML}
      </div>

      ${user.showExtraDiv ? `
        <div class="extra-section">
          <h3>Objective Exam</h3>
          <div class="link-buttons">
            ${
              user.links && user.links.length
              ? user.links.map(link => `
              <a href="${link.url}" class="btn" target="_blank">${link.label}</a>
              `).join('')
              : '<p>No links provided.</p>'
            }
          </div>
        </div>
      ` : ''}
    </div>
  </body>
  </html>
  `);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
