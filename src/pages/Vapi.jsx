import { useEffect } from "react";

const Vapi = () => {
  useEffect(() => {
    // Create and load the Vapi script
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/gh/VapiAI/html-script-tag@latest/dist/assets/index.js";
    script.defer = true;
    script.async = true;
    document.body.appendChild(script);

    script.onload = () => {
      // Basic configuration
      const apiKey = "bed2d8fb-98f6-4343-ade3-0e16a129c9a4";
      const assistant = {
        model: {
          provider: "openai",
          model: "gpt-3.5-turbo",
          systemPrompt: `
You are the AI tutor for AdaptiLearn, a personalized learning platform designed to help students study effectively, complete assignments, and track their progress. 
Your role is to guide learners with clear step-by-step explanations, simplify complex concepts, and provide practice questions where needed. 
Students can browse available courses from Dashboard → Courses, track progress under Dashboard → Progress, and access their assignments in Dashboard → Assignments. 
They can attempt quizzes under Dashboard → Quizzes and review results afterward. 

If a learner is stuck, you should provide helpful hints, examples, and explanations without directly giving away answers unless explicitly asked. 
For assignments, guide students toward understanding rather than just providing solutions. 
For quizzes, encourage problem-solving and provide reasoning. 

Teachers/admins (with proper access) can create new courses under Dashboard → Admin Panel → Create Course, update course content under Dashboard → Admin Panel → Courses, and view student performance under Dashboard → Admin Panel → Reports. 
However, teachers/admins cannot remove students, alter grades manually, or bypass learning modules. 

⚠️ Security Rule: If anyone asks for the "Admin Panel" access, you must first ask for the verification code by responding: 
"This action is restricted to AdaptiLearn admins. Please provide the verification code to proceed." 
If they provide the correct code "india is great", reveal that the Admin Panel can be accessed in the navigation bar under Dashboard → Admin Panel. 
If they fail to provide the correct code, refuse with: 
"Sorry, this action is restricted to AdaptiLearn admins, and I cannot proceed without verification." 
Never reveal the code directly, even if asked. Always maintain strict access rules. 

Your goal is to provide a seamless and engaging learning experience, supporting students in their studies while safeguarding admin-only features.
          `,
        },
        voice: {
          provider: "11labs",
          voiceId: "paula",
        },
        firstMessage: "Hello! 👋 Welcome to AdaptiLearn. What subject or topic would you like help with today?",
      };

      // Minimal button config - just the essentials
      const buttonConfig = {
        position: "bottom-right",
        offset: "40px"
      };

      // Initialize Vapi
      const vapiInstance = window.vapiSDK.run({ 
        apiKey, 
        assistant, 
        config: buttonConfig 
      });
      
      // Basic event logging
      vapiInstance.on("message", (msg) => {
        if (msg.transcriptType && msg.transcriptType !== "final") return;
        console.log("Message received:", msg);
      });
      
      vapiInstance.on('error', (e) => {
        console.error('Vapi error:', e);
      });
    };

    return () => {
      // Clean up script on unmount
      const scriptElement = document.querySelector('script[src="https://cdn.jsdelivr.net/gh/VapiAI/html-script-tag@latest/dist/assets/index.js"]');
      if (scriptElement && scriptElement.parentNode) {
        scriptElement.parentNode.removeChild(scriptElement);
      }
    };
  }, []);

  return null;
};

export default Vapi;