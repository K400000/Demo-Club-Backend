// src/config/swagger.js
import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Club API Documentation",
      version: "1.0.0",
      description:
        "RESTful API สำหรับระบบจัดการชมรม สมาชิก และกิจกรรม (รองรับ httpOnly Cookie Auth)",
    },
    servers: [
      {
        url: "https://club-api-0jf4.onrender.com",
        description: "Production (Render)",
      },
      {
        url: "http://localhost:3000",
        description: "Local Development",
      },
    ],

    components: {
      securitySchemes: {
        // กำหนดรูปแบบ Auth เป็น httpOnly Cookie (ตั้งชื่อให้ตรงกับชื่อ Cookie ตอน res.cookie ใน auth.controller.js)
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "token", // <-- เช็กชื่อ Cookie ใน auth.controller.js ของนาย ถ้าใช้ชื่ออื่นให้แก้ตรงนี้
        },
      },
    },
  },
  // สแกนหา @swagger comment ในโฟลเดอร์ routes ทั้งหมด
  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
