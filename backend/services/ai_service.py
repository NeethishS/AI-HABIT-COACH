"""
AI Service
Handles AI-powered features using OpenAI and Google Gemini
"""

import os
from typing import List, Dict, Optional
from dotenv import load_dotenv

# Uncomment when ready to use
from openai import OpenAI
import google.generativeai as genai

load_dotenv()


class AIService:
    """Service for AI-powered features"""
    
    def __init__(self):
        """Initialize AI clients"""
        self.openai_api_key = os.getenv("OPENAI_API_KEY")
        self.google_api_key = os.getenv("GOOGLE_API_KEY")
        self.openrouter_api_key = os.getenv("OPENROUTER_API_KEY")
        
        # Initialize OpenRouter Client
        self.openrouter_client = None
        if self.openrouter_api_key:
            self.openrouter_client = OpenAI(
                base_url="https://openrouter.ai/api/v1",
                api_key=self.openrouter_api_key,
            )
        
        # TODO: Initialize AI clients when ready
        # openai.api_key = self.openai_api_key
        # genai.configure(api_key=self.google_api_key)
        
        self.use_openai = bool(self.openai_api_key)
        self.use_gemini = bool(self.google_api_key)
    
    
    # --- Mock Question Bank (Fallback) ---
    QUESTION_BANK = {
        "Programming": [
            {"id": "prog_1", "question": "What does DRY stand for?", "options": ["Don't Repeat Yourself", "Do Repeat Yourself", "Data Redundancy Yield", "Don't Return Yield"], "correct_answer": 0},
            {"id": "prog_2", "question": "Which language is known as the language of the web?", "options": ["Python", "Java", "JavaScript", "C++"], "correct_answer": 2},
            {"id": "prog_3", "question": "What is the output of 2 + '2' in JavaScript?", "options": ["4", "'22'", "NaN", "Error"], "correct_answer": 1},
            {"id": "prog_4", "question": "Which symbol is used for comments in Python?", "options": ["//", "/* */", "#", "--"], "correct_answer": 2},
            {"id": "prog_5", "question": "What is an infinite loop?", "options": ["A loop that never ends", "A loop that runs once", "A loop that runs 1000 times", "A loop inside a loop"], "correct_answer": 0}
        ],
        "DSA": [
            {"id": "dsa_1", "question": "What is the time complexity of binary search?", "options": ["O(n)", "O(n^2)", "O(log n)", "O(1)"], "correct_answer": 2},
            {"id": "dsa_2", "question": "Which data structure follows LIFO?", "options": ["Queue", "Stack", "Linked List", "Tree"], "correct_answer": 1},
            {"id": "dsa_3", "question": "What is the worst case complexity of QuickSort?", "options": ["O(n log n)", "O(n^2)", "O(n)", "O(log n)"], "correct_answer": 1},
            {"id": "dsa_4", "question": "Which algorithm is used for finding shortest path?", "options": ["DFS", "BFS", "Dijkstra", "Merge Sort"], "correct_answer": 2},
            {"id": "dsa_5", "question": "What is a hash table used for?", "options": ["Sorting", "Fast lookups", "Storing trees", "Sequential access"], "correct_answer": 1}
        ],
        "DBMS": [
            {"id": "dbms_1", "question": "What does SQL stand for?", "options": ["Structured Query Language", "Simple Query Language", "Standard Query Logic", "System Query Link"], "correct_answer": 0},
            {"id": "dbms_2", "question": "Which key uniquely identifies a record?", "options": ["Foreign Key", "Primary Key", "Candidate Key", "Super Key"], "correct_answer": 1},
            {"id": "dbms_3", "question": "What is Normalization?", "options": ["Adding redundancy", "Reducing redundancy", "Creating tables", "Deleting data"], "correct_answer": 1},
            {"id": "dbms_4", "question": "Which command is used to remove a table?", "options": ["DELETE", "REMOVE", "DROP", "TRUNCATE"], "correct_answer": 2},
            {"id": "dbms_5", "question": "What is ACID property?", "options": ["Atomicity, Consistency, Isolation, Durability", "Accuracy, Consistency, Integrity, Data", "Access, Control, ID, Data", "None"], "correct_answer": 0}
        ],
        "OS": [
            {"id": "os_1", "question": "What is the core of an OS called?", "options": ["Shell", "Kernel", "CPU", "Memory"], "correct_answer": 1},
            {"id": "os_2", "question": "What is a deadlock?", "options": ["System crash", "Two processes waiting for each other", "Memory leak", "CPU idle"], "correct_answer": 1},
            {"id": "os_3", "question": "Which scheduling algorithm is preemptive?", "options": ["FCFS", "SJF", "Round Robin", "None"], "correct_answer": 2},
            {"id": "os_4", "question": "What is virtual memory?", "options": ["RAM", "Hard disk used as RAM", "Cache", "ROM"], "correct_answer": 1},
            {"id": "os_5", "question": "What is a semaphore?", "options": ["Hardware device", "Signaling mechanism", "Memory block", "Process"], "correct_answer": 1}
        ],
        "Aptitude": [
            {"id": "apt_1", "question": "If 2x = 10, what is x?", "options": ["2", "5", "10", "20"], "correct_answer": 1},
            {"id": "apt_2", "question": "What comes next: 2, 4, 8, 16, ...?", "options": ["24", "30", "32", "64"], "correct_answer": 2},
            {"id": "apt_3", "question": "Probability of getting heads in a coin toss?", "options": ["1/2", "1/4", "1", "0"], "correct_answer": 0},
            {"id": "apt_4", "question": "Speed = Distance / ?", "options": ["Time", "Mass", "Acceleration", "Force"], "correct_answer": 0},
            {"id": "apt_5", "question": "15% of 200 is?", "options": ["20", "30", "40", "15"], "correct_answer": 1}
        ]
    }

    async def generate_quiz_questions(
        self, 
        difficulty: str = "medium",
        topic: Optional[str] = None,
        count: int = 5
    ) -> List[Dict]:
        """
        Generate quiz questions using AI or fallback to question bank
        
        Args:
            difficulty: Question difficulty (easy, medium, hard)
            topic: Optional topic for questions
            count: Number of questions to generate
            
        Returns:
            List of quiz questions with options and correct answers
        """
        # Try using Grok (OpenRouter) first
        if self.openrouter_client:
            try:
                # Construct prompt based on difficulty
                difficulty_instruction = f"Difficulty: {difficulty}."
                if difficulty == "mixed":
                    difficulty_instruction = "Generate 5 questions ranging from Easy to Medium to Hard (progressive difficulty)."
                
                prompt = f"""
                Generate {count} NEW and UNIQUE multiple choice questions for a quiz on the topic: "{topic}".
                {difficulty_instruction}
                
                Return ONLY a raw JSON array of objects. Do not include markdown formatting (like ```json).
                Each object must have:
                - "question": string
                - "options": array of 4 strings
                - "correct_answer": integer (index 0-3 of the correct option)
                
                Example format:
                [
                    {{
                        "question": "What is 2+2?",
                        "options": ["3", "4", "5", "6"],
                        "correct_answer": 1
                    }}
                ]
                """
                
                response = self.openrouter_client.chat.completions.create(
                    model="x-ai/grok-3-beta",
                    messages=[
                        {"role": "system", "content": "You are a helpful quiz generator. Output valid JSON only."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.9, # Higher temperature for more variety
                    max_tokens=1500
                )
                
                content = response.choices[0].message.content.strip()
                
                # Clean up markdown if present
                if content.startswith("```json"):
                    content = content[7:]
                if content.startswith("```"):
                    content = content[3:]
                if content.endswith("```"):
                    content = content[:-3]
                    
                import json
                questions = json.loads(content.strip())
                
                # Validate and format
                formatted_questions = []
                for i, q in enumerate(questions):
                    formatted_questions.append({
                        "id": f"grok_{i}_{topic}_{difficulty}",
                        "question": q["question"],
                        "options": q["options"],
                        "correct_answer": int(q["correct_answer"])
                    })
                    
                return formatted_questions[:count]
                
            except Exception as e:
                print(f"Grok AI generation failed: {e}")
                with open("grok_error.txt", "w") as f:
                    f.write(str(e))
                # Fallback to question bank below
        
        # Fallback to Question Bank
        if not topic:
            topic = "Programming"
            
        # Simple fuzzy match or default
        bank_topic = "Programming"
        for key in self.QUESTION_BANK.keys():
            if key.lower() in str(topic).lower():
                bank_topic = key
                break
                
        questions = self.QUESTION_BANK.get(bank_topic, self.QUESTION_BANK["Programming"])
        
        # Limit count
        return questions[:count]
    
    async def generate_motivational_message(self, context: Dict) -> str:
        """
        Generate personalized motivational message
        
        Args:
            context: User context (focus score, streak, etc.)
            
        Returns:
            Motivational message
        """
        # TODO: Implement AI-based message generation
        
        focus_score = context.get("focus_score", 0)
        streak = context.get("streak", 0)
        
        prompt = f"""
        Generate a short, encouraging message for a student.
        Their current focus score is {focus_score}/100.
        They have a {streak}-day study streak.
        Keep it under 20 words, positive and motivating.
        """
        
        # if self.use_gemini:
        #     model = genai.GenerativeModel('gemini-pro')
        #     response = model.generate_content(prompt)
        #     return response.text
        
        # Fallback messages
        if focus_score >= 80:
            return "Excellent focus! You're crushing it! 🔥"
        elif focus_score >= 60:
            return "Good work! Keep the momentum going! 💪"
        else:
            return "Every session counts! You've got this! 🌟"
    
    async def analyze_study_pattern(self, sessions: List[Dict]) -> Dict:
        """
        Analyze study patterns and provide insights
        
        Args:
            sessions: List of recent study sessions
            
        Returns:
            Analysis and recommendations
        """
        # TODO: Implement AI-based pattern analysis
        
        prompt = f"""
        Analyze these study sessions and provide insights:
        {sessions}
        
        Provide:
        1. Key patterns observed
        2. Strengths
        3. Areas for improvement
        4. Specific recommendations
        """
        
        # if self.use_openai:
        #     response = openai.ChatCompletion.create(
        #         model="gpt-4",
        #         messages=[{"role": "user", "content": prompt}]
        #     )
        #     # Parse and return analysis
        #     pass
        
        # Mock analysis
        return {
            "patterns": ["Consistent morning study", "Declining afternoon focus"],
            "strengths": ["Good session completion rate", "Regular breaks"],
            "improvements": ["Reduce afternoon distractions", "Extend session duration"],
            "recommendations": [
                "Schedule important tasks in the morning",
                "Take a short walk before afternoon sessions",
                "Try 30-minute sessions instead of 25"
            ]
        }
    
    async def generate_study_plan(self, user_data: Dict) -> Dict:
        """
        Generate personalized study plan
        
        Args:
            user_data: User information and goals
            
        Returns:
            Personalized study plan
        """
        # TODO: Implement AI-based study plan generation
        
        goal = user_data.get("goal", "exam preparation")
        available_hours = user_data.get("available_hours", 4)
        
        prompt = f"""
        Create a personalized study plan for a student.
        Goal: {goal}
        Available time per day: {available_hours} hours
        
        Provide a structured daily plan with:
        - Session timings
        - Break intervals
        - Focus areas
        - Weekly goals
        """
        
        # if self.use_gemini:
        #     model = genai.GenerativeModel('gemini-pro')
        #     response = model.generate_content(prompt)
        #     # Parse and structure the plan
        #     pass
        
        # Mock plan
        return {
            "daily_sessions": 6,
            "session_duration": 25,
            "break_duration": 5,
            "schedule": [
                {"time": "09:00-11:00", "activity": "High-priority subjects"},
                {"time": "11:00-11:15", "activity": "Long break"},
                {"time": "11:15-13:00", "activity": "Practice problems"},
                {"time": "14:00-16:00", "activity": "Review and revision"}
            ]
        }
    
    async def generate_session_feedback(self, session_data: Dict) -> str:
        """
        Generate personalized feedback for a focus session
        
        Args:
            session_data: Session details (duration, focus_score, etc.)
            
        Returns:
            Feedback string
        """
        if not self.openrouter_client:
            return "Great job on completing your session! Keep it up! 🚀"
            
        try:
            duration = session_data.get("duration_minutes", 25)
            score = session_data.get("focus_score", 0)
            completed = session_data.get("completed", False)
            
            prompt = f"""
            Generate a short, encouraging feedback report for a student who just finished a study session.
            
            Session Details:
            - Duration: {duration} minutes
            - Focus Score: {score}/100
            - Completed: {"Yes" if completed else "No (Stopped early)"}
            
            Provide:
            1. A positive reinforcement.
            2. A specific tip for improvement based on the score/duration.
            
            Keep it under 50 words. Use emojis.
            """
            
            response = self.openrouter_client.chat.completions.create(
                model="x-ai/grok-3-beta",
                messages=[
                    {"role": "system", "content": "You are a supportive study coach."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=200
            )
            
            return response.choices[0].message.content.strip()
            
        except Exception as e:
            print(f"Feedback generation failed: {e}")
            return "Good session! Consistency is key. See you next time! 👋"

    async def get_smart_break_suggestion(self, session_data: Dict) -> str:
        """
        Suggest appropriate break activity based on session
        
        Args:
            session_data: Current session information
            
        Returns:
            Break activity suggestion
        """
        duration = session_data.get("duration", 25)
        focus_score = session_data.get("focus_score", 75)
        
        # Simple logic for now
        if duration >= 50:
            return "Take a 10-minute walk outside 🚶"
        elif focus_score < 60:
            return "Do some light stretching 🧘"
        else:
            return "Grab some water and relax 💧"

    async def chat_with_gemini(self, message: str, history: List[Dict] = [], context: Dict = {}) -> str:
        """
        Chat with Gemini model
        
        Args:
            message: User message
            history: Chat history (optional)
            context: User context (profile, stats, etc.)
            
        Returns:
            AI response
        """
        if not self.use_gemini:
            return "I'm sorry, but I haven't been configured with a Google API key yet. Please add GOOGLE_API_KEY to the .env file."
            
        try:
            # Construct context string
            context_str = ""
            if context:
                user = context.get("user", {}) or {}
                streaks = context.get("streaks", {}) or {}
                stats = context.get("stats", {}) or {}
                
                name = user.get("name", "Student") or "Student"
                current_streak = streaks.get("current_streak", 0)
                focus_score = stats.get("average_focus_score", 0)
                
                context_str = f"""
System Context:
You are FocusForge AI, a helpful study assistant.
User Name: {name}
Current Streak: {current_streak} days
Average Focus Score: {focus_score}
"""

            # Prepend context to the message
            full_message = f"{context_str}\nUser Message: {message}" if context_str else message

            # Use a model available to the key (gemini-2.0-flash found in list)
            model = genai.GenerativeModel('gemini-2.0-flash')
            
            # Convert history to Gemini format if needed, or just send prompt
            # For simplicity, we'll just send the message for now, or construct a prompt
            # Ideally, use start_chat with history
            
            chat = model.start_chat(history=[])
            response = chat.send_message(full_message)
            return response.text
            
        except Exception as e:
            error_str = str(e)
            if "429" in error_str:
                return "I'm receiving too many messages right now. Please give me a minute to catch my breath! 😅 (API Rate Limit Reached)"
            print(f"Gemini Error: {e}")
            return f"Error: {error_str}"
