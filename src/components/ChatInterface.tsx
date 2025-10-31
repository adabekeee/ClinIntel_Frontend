import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import axios from "axios";
import { Heart, Loader2, MessageCircle, Send, Stethoscope } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

interface Message {
    id: string;
    type: "bot" | "user";
    content: string;
    timestamp: Date;
    isTyping?: boolean;
}

interface Symptom {
    id: string;
    name: string;
    category: string;
}

// const SYMPTOMS: Symptom[] = [
//   { "id": "itching", "name": "Itching", "category": "Dermatological" },
//   { "id": "skin_rash", "name": "Skin rash", "category": "Dermatological" },
//   { "id": "nodal_skin_eruptions", "name": "Nodal skin eruptions", "category": "Dermatological" },
//   { "id": "dischromic_patches", "name": "Dischromic patches", "category": "Dermatological" },
//   { "id": "continuous_sneezing", "name": "Continuous sneezing", "category": "Respiratory" },
//   { "id": "shivering", "name": "Shivering", "category": "General" },
//   { "id": "chills", "name": "Chills", "category": "General" },
//   { "id": "watering_from_eyes", "name": "Watering from eyes", "category": "Ophthalmological" },
//   { "id": "stomach_pain", "name": "Stomach pain", "category": "Gastrointestinal" },
//   { "id": "acidity", "name": "Acidity", "category": "Gastrointestinal" },
//   { "id": "ulcers_on_tongue", "name": "Ulcers on tongue", "category": "Oral" },
//   { "id": "vomiting", "name": "Vomiting", "category": "Gastrointestinal" },
//   { "id": "cough", "name": "Cough", "category": "Respiratory" },
//   { "id": "chest_pain", "name": "Chest pain", "category": "Cardiovascular" },
//   { "id": "yellowish_skin", "name": "Yellowish skin", "category": "Hepatic" },
//   { "id": "nausea", "name": "Nausea", "category": "Gastrointestinal" },
//   { "id": "loss_of_appetite", "name": "Loss of appetite", "category": "General" },
//   { "id": "abdominal_pain", "name": "Abdominal pain", "category": "Gastrointestinal" },
//   { "id": "yellowing_of_eyes", "name": "Yellowing of eyes", "category": "Hepatic" },
//   { "id": "burning_micturition", "name": "Burning micturition", "category": "Urological" },
//   { "id": "spotting_urination", "name": "Spotting during urination", "category": "Urological" },
//   { "id": "passage_of_gases", "name": "Passage of gases", "category": "Gastrointestinal" },
//   { "id": "internal_itching", "name": "Internal itching", "category": "General" },
//   { "id": "indigestion", "name": "Indigestion", "category": "Gastrointestinal" },
//   { "id": "muscle_wasting", "name": "Muscle wasting", "category": "Musculoskeletal" },
//   { "id": "patches_in_throat", "name": "Patches in throat", "category": "Respiratory" },
//   { "id": "high_fever", "name": "High fever", "category": "General" },
//   { "id": "extra_marital_contacts", "name": "Extra-marital contacts", "category": "Behavioral" },
//   { "id": "fatigue", "name": "Fatigue", "category": "General" },
//   { "id": "weight_loss", "name": "Weight loss", "category": "General" },
//   { "id": "restlessness", "name": "Restlessness", "category": "Neurological" },
//   { "id": "lethargy", "name": "Lethargy", "category": "General" },
//   { "id": "irregular_sugar_level", "name": "Irregular sugar level", "category": "Endocrine" },
//   { "id": "blurred_and_distorted_vision", "name": "Blurred and distorted vision", "category": "Ophthalmological" },
//   { "id": "obesity", "name": "Obesity", "category": "Endocrine" },
//   { "id": "excessive_hunger", "name": "Excessive hunger", "category": "Endocrine" },
//   { "id": "increased_appetite", "name": "Increased appetite", "category": "Endocrine" },
//   { "id": "polyuria", "name": "Polyuria", "category": "Urological" },
//   { "id": "sunken_eyes", "name": "Sunken eyes", "category": "General" },
//   { "id": "dehydration", "name": "Dehydration", "category": "General" },
//   { "id": "diarrhoea", "name": "Diarrhea", "category": "Gastrointestinal" },
//   { "id": "breathlessness", "name": "Breathlessness", "category": "Respiratory" },
//   { "id": "family_history", "name": "Family history", "category": "Genetic" },
//   { "id": "mucoid_sputum", "name": "Mucoid sputum", "category": "Respiratory" },
//   { "id": "headache", "name": "Headache", "category": "Neurological" },
//   { "id": "dizziness", "name": "Dizziness", "category": "Neurological" },
//   { "id": "loss_of_balance", "name": "Loss of balance", "category": "Neurological" },
//   { "id": "lack_of_concentration", "name": "Lack of concentration", "category": "Neurological" },
//   { "id": "stiff_neck", "name": "Stiff neck", "category": "Musculoskeletal" },
//   { "id": "depression", "name": "Depression", "category": "Psychological" },
//   { "id": "irritability", "name": "Irritability", "category": "Psychological" },
//   { "id": "visual_disturbances", "name": "Visual disturbances", "category": "Ophthalmological" },
//   { "id": "back_pain", "name": "Back pain", "category": "Musculoskeletal" },
//   { "id": "weakness_in_limbs", "name": "Weakness in limbs", "category": "Neurological" },
//   { "id": "neck_pain", "name": "Neck pain", "category": "Musculoskeletal" },
//   { "id": "weakness_of_one_body_side", "name": "Weakness of one body side", "category": "Neurological" },
//   { "id": "altered_sensorium", "name": "Altered sensorium", "category": "Neurological" },
//   { "id": "dark_urine", "name": "Dark urine", "category": "Urological" },
//   { "id": "sweating", "name": "Sweating", "category": "General" },
//   { "id": "muscle_pain", "name": "Muscle pain", "category": "Musculoskeletal" },
//   { "id": "mild_fever", "name": "Mild fever", "category": "General" },
//   { "id": "swelled_lymph_nodes", "name": "Swelled lymph nodes", "category": "Immunological" },
//   { "id": "malaise", "name": "Malaise", "category": "General" },
//   { "id": "red_spots_over_body", "name": "Red spots over body", "category": "Dermatological" },
//   { "id": "joint_pain", "name": "Joint pain", "category": "Musculoskeletal" },
//   { "id": "pain_behind_the_eyes", "name": "Pain behind the eyes", "category": "Ophthalmological" },
//   { "id": "constipation", "name": "Constipation", "category": "Gastrointestinal" },
//   { "id": "toxic_look_(typhos)", "name": "Toxic look (typhos)", "category": "General" },
//   { "id": "belly_pain", "name": "Belly pain", "category": "Gastrointestinal" },
//   { "id": "yellow_urine", "name": "Yellow urine", "category": "Urological" },
//   { "id": "receiving_blood_transfusion", "name": "Receiving blood transfusion", "category": "History" },
//   { "id": "receiving_unsterile_injections", "name": "Receiving unsterile injections", "category": "History" },
//   { "id": "coma", "name": "Coma", "category": "Neurological" },
//   { "id": "stomach_bleeding", "name": "Stomach bleeding", "category": "Gastrointestinal" },
//   { "id": "acute_liver_failure", "name": "Acute liver failure", "category": "Hepatic" },
//   { "id": "swelling_of_stomach", "name": "Swelling of stomach", "category": "Gastrointestinal" },
//   { "id": "distention_of_abdomen", "name": "Distention of abdomen", "category": "Gastrointestinal" },
//   { "id": "history_of_alcohol_consumption", "name": "History of alcohol consumption", "category": "History" },
//   { "id": "fluid_overload", "name": "Fluid overload", "category": "Cardiovascular" },
//   { "id": "phlegm", "name": "Phlegm", "category": "Respiratory" },
//   { "id": "blood_in_sputum", "name": "Blood in sputum", "category": "Respiratory" },
//   { "id": "throat_irritation", "name": "Throat irritation", "category": "Respiratory" },
//   { "id": "redness_of_eyes", "name": "Redness of eyes", "category": "Ophthalmological" },
//   { "id": "sinus_pressure", "name": "Sinus pressure", "category": "Respiratory" },
//   { "id": "runny_nose", "name": "Runny nose", "category": "Respiratory" },
//   { "id": "congestion", "name": "Congestion", "category": "Respiratory" },
//   { "id": "loss_of_smell", "name": "Loss of smell", "category": "Neurological" },
//   { "id": "fast_heart_rate", "name": "Fast heart rate", "category": "Cardiovascular" },
//   { "id": "rusty_sputum", "name": "Rusty sputum", "category": "Respiratory" },
//   { "id": "pain_during_bowel_movements", "name": "Pain during bowel movements", "category": "Gastrointestinal" },
//   { "id": "pain_in_anal_region", "name": "Pain in anal region", "category": "Gastrointestinal" },
//   { "id": "bloody_stool", "name": "Bloody stool", "category": "Gastrointestinal" },
//   { "id": "irritation_in_anus", "name": "Irritation in anus", "category": "Gastrointestinal" },
//   { "id": "cramps", "name": "Cramps", "category": "Musculoskeletal" },
//   { "id": "bruising", "name": "Bruising", "category": "Hematological" },
//   { "id": "swollen_legs", "name": "Swollen legs", "category": "Cardiovascular" },
//   { "id": "swollen_blood_vessels", "name": "Swollen blood vessels", "category": "Cardiovascular" },
//   { "id": "prominent_veins_on_calf", "name": "Prominent veins on calf", "category": "Cardiovascular" },
//   { "id": "weight_gain", "name": "Weight gain", "category": "Endocrine" },
//   { "id": "cold_hands_and_feets", "name": "Cold hands and feet", "category": "Cardiovascular" },
//   { "id": "mood_swings", "name": "Mood swings", "category": "Psychological" },
//   { "id": "puffy_face_and_eyes", "name": "Puffy face and eyes", "category": "Endocrine" },
//   { "id": "enlarged_thyroid", "name": "Enlarged thyroid", "category": "Endocrine" },
//   { "id": "brittle_nails", "name": "Brittle nails", "category": "Dermatological" },
//   { "id": "swollen_extremeties", "name": "Swollen extremities", "category": "Cardiovascular" },
//   { "id": "abnormal_menstruation", "name": "Abnormal menstruation", "category": "Reproductive" },
//   { "id": "muscle_weakness", "name": "Muscle weakness", "category": "Musculoskeletal" },
//   { "id": "anxiety", "name": "Anxiety", "category": "Psychological" },
//   { "id": "slurred_speech", "name": "Slurred speech", "category": "Neurological" },
//   { "id": "palpitations", "name": "Palpitations", "category": "Cardiovascular" },
//   { "id": "drying_and_tingling_lips", "name": "Drying and tingling lips", "category": "Neurological" },
//   { "id": "knee_pain", "name": "Knee pain", "category": "Musculoskeletal" },
//   { "id": "hip_joint_pain", "name": "Hip joint pain", "category": "Musculoskeletal" },
//   { "id": "swelling_joints", "name": "Swelling joints", "category": "Musculoskeletal" },
//   { "id": "painful_walking", "name": "Painful walking", "category": "Musculoskeletal" },
//   { "id": "movement_stiffness", "name": "Movement stiffness", "category": "Musculoskeletal" },
//   { "id": "spinning_movements", "name": "Spinning movements", "category": "Neurological" },
//   { "id": "unsteadiness", "name": "Unsteadiness", "category": "Neurological" },
//   { "id": "pus_filled_pimples", "name": "Pus-filled pimples", "category": "Dermatological" },
//   { "id": "blackheads", "name": "Blackheads", "category": "Dermatological" },
//   { "id": "scurring", "name": "Scurring", "category": "Dermatological" },
//   { "id": "bladder_discomfort", "name": "Bladder discomfort", "category": "Urological" },
//   { "id": "foul_smell_of_urine", "name": "Foul smell of urine", "category": "Urological" },
//   { "id": "continuous_feel_of_urine", "name": "Continuous feel of urine", "category": "Urological" },
//   { "id": "skin_peeling", "name": "Skin peeling", "category": "Dermatological" },
//   { "id": "silver_like_dusting", "name": "Silver-like dusting", "category": "Dermatological" },
//   { "id": "small_dents_in_nails", "name": "Small dents in nails", "category": "Dermatological" },
//   { "id": "inflammatory_nails", "name": "Inflammatory nails", "category": "Dermatological" },
//   { "id": "blister", "name": "Blister", "category": "Dermatological" },
//   { "id": "red_sore_around_nose", "name": "Red sore around nose", "category": "Dermatological" },
//   { "id": "yellow_crust_ooze", "name": "Yellow crust ooze", "category": "Dermatological" }
// ];

const CONVERSATION_STEPS = [
    "Hi there! 😊 I'm ClinIntel, your friendly medical assistant. I'm here to help you understand your symptoms better. Please Enter <b>\"Ready\"</b> to get assessed",
    "I want you to know that while I can provide helpful insights, I'm not a replacement for professional medical care.",
    "Let's start by understanding what's been bothering you. I'll ask you about some common symptoms in just a moment.",
    "Don't worry - this process is completely confidential and designed to help guide you toward the right care.",
    "Now, let's go through a symptom checklist together. Please select any symptoms you've been experiencing recently:",
];

export function ChatInterface() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [currentStep, setCurrentStep] = useState(0);
    const [isTyping, setIsTyping] = useState(false);
    const [showSymptoms, setShowSymptoms] = useState(false);
    const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
    const [isConnecting, setIsConnecting] = useState(false);
    const [diagnosis, setDiagnosis] = useState<string>("");
    const [socket, setSocket] = useState<Socket | null>(null);
    const [inputMessage, setInputMessage] = useState("");
    const [conversationPhase, setConversationPhase] = useState<"greeting" | "chatting" | "symptoms" | "diagnosis">("greeting");
    const [SYMPTOMS, setSymptoms] = useState<Symptom[]>([]);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        // Fetch symptoms data from the JSON file
        axios
            .get("http://localhost:8000/get_symptoms")
            .then((response) => {
                setSymptoms(response.data);
            })
            .catch((error) => {
                console.error("Error fetching symptoms:", error);
            });

        // Start the conversation
        const timer = setTimeout(() => {
            addBotMessage(CONVERSATION_STEPS[0]);
            setTimeout(() => {
                setConversationPhase("chatting");
            }, 3000);
        }, 1000);
        return () => clearTimeout(timer);
    }, []);

    const addBotMessage = (content: string, delay: number = 2000) => {
        setIsTyping(true);

        setTimeout(() => {
            const newMessage: Message = {
                id: Date.now().toString(),
                type: "bot",
                content,
                timestamp: new Date(),
            };

            setMessages((prev) => [...prev, newMessage]);
            setIsTyping(false);
        }, delay);
    };

    const addUserMessage = (content: string) => {
        const newMessage: Message = {
            id: Date.now().toString(),
            type: "user",
            content,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, newMessage]);
    };

    const handleSendMessage = (e?: React.FormEvent) => {
        e?.preventDefault();

        if (!inputMessage.trim()) return;

        addUserMessage(inputMessage);
        const userInput = inputMessage.toLowerCase();
        setInputMessage("");

        // Simple conversation responses based on user input
        setTimeout(() => {
            if (conversationPhase === "chatting") {
                handleChatResponse(userInput);
            }
        }, 1000);
    };

    const handleChatResponse = (userInput: string) => {
        let response = "";

        if (userInput.includes("hello") || userInput.includes("hi")) {
            response = "Hello! I'm so glad you're here. How are you feeling today? 😊";
        } else if (userInput.includes("pain") || userInput.includes("hurt")) {
            response =
                "I'm sorry to hear you're experiencing pain. That must be uncomfortable. Let's work together to understand your symptoms better.";
        } else if (userInput.includes("sick") || userInput.includes("unwell") || userInput.includes("feel bad")) {
            response = "I understand you're not feeling well. You've come to the right place for help. Let's figure out what might be going on.";
        } else if (userInput.includes("fever") || userInput.includes("temperature")) {
            response = "Fever can be concerning. Have you been able to measure your temperature? Let's go through some symptoms together.";
        } else if (userInput.includes("tired") || userInput.includes("fatigue")) {
            response = "Feeling tired can have many causes. It's good that you're paying attention to how your body feels.";
        } else if (userInput.includes("help") || userInput.includes("symptoms")) {
            response = "Of course! I'm here to help you understand your symptoms. Let me guide you through our symptom checker.";
        } else if (userInput.includes("ready") || userInput.includes("yes") || userInput.includes("sure")) {
            response = "Great! I'm ready when you are. Let's move on to our symptom checklist so I can better understand what you're experiencing.";
            setTimeout(() => {
                setConversationPhase("symptoms");
                setShowSymptoms(true);
            }, 2000);
        } else {
            response =
                "Thank you for sharing that with me. I want to make sure I give you the best guidance possible. Are you ready to go through our symptom checklist together?";
        }

        addBotMessage(response, 1500);
    };

    const handleSymptomChange = (symptomId: string, checked: boolean) => {
        setSelectedSymptoms((prev) => (checked ? [...prev, symptomId] : prev.filter((id) => id !== symptomId)));
    };

    // Import at the top of your file:
    // import { io, Socket } from "socket.io-client";

    const connectWebSocket = () => {
        try {
            const socket = io("http://127.0.0.1:8000"); // Configurable port
            socket.on("connect", () => {
                console.log("Connected to medical diagnosis backend");
                setSocket(socket as unknown as Socket); // For compatibility with existing state
            });

            socket.on("prediction", (data: { disease: string; recommendations: string[] }) => {
                setIsConnecting(false);
                addBotMessage(
                    `Based on your symptoms, here's what I found: You might be experiencing <span style="color: blue;font-weight: bold;">${data.disease}</span>`,
                    1000
                );
                addBotMessage(
                    `Here are some recommendations to help you manage your symptoms: </br> <ul style="font-weight: bold;">${data.recommendations
                        ?.map((rec) => `<li> - ${rec}</li>`)
                        .join("")}</ul>`,
                    1000
                );
                addBotMessage(
                    "Please remember that this is just an initial assessment. For a proper diagnosis and treatment, please consult with a healthcare professional.",
                    3000
                );
                addBotMessage("If you'd like to try the assessment again, just type <b>\"Ready\"</b> and we'll start over! 🔄😊", 4000);

                // setIsConnecting(true);
                setSelectedSymptoms([]);
                setConversationPhase("chatting");
            });

            socket.on("connect_error", () => {
                handleConnectionError();
            });

            socket.on("disconnect", () => {
                console.log("Socket.IO connection closed");
                setSocket(null);
            });

            return socket as unknown as Socket; // For compatibility with existing code
        } catch (error) {
            handleConnectionError();
            return null;
        }
    };

    const handleConnectionError = () => {
        setIsConnecting(false);
        addBotMessage(
            "I'm having trouble connecting to my diagnostic system right now. Here's a general assessment based on your selected symptoms:",
            1000
        );

        setTimeout(() => {
            addBotMessage("Please consult with a healthcare professional for proper diagnosis and treatment.", 3000);
        }, 2000);

        // Provide a simple rule-based response as fallback
        // const mockDiagnosis = generateMockDiagnosis(selectedSymptoms);
        // setTimeout(() => {
        //     addBotMessage(mockDiagnosis, 1000);
        //     addBotMessage("Please consult with a healthcare professional for proper diagnosis and treatment.", 3000);
        // }, 2000);
    };

    // const generateMockDiagnosis = (symptoms: string[]) => {
    //     if (symptoms.length === 0) {
    //         return "You haven't selected any symptoms. If you're feeling well, that's great! If you have concerns, please don't hesitate to consult a healthcare provider.";
    //     }

    //     const hasRespiratory = symptoms.some((s) => ["cough", "shortness_breath", "sore_throat", "runny_nose"].includes(s));
    //     const hasFever = symptoms.includes("fever");
    //     const hasGI = symptoms.some((s) => ["nausea", "vomiting", "diarrhea"].includes(s));

    //     if (hasRespiratory && hasFever) {
    //         return "Your symptoms suggest you might have a respiratory infection, possibly flu or cold. Rest, stay hydrated, and monitor your symptoms.";
    //     } else if (hasGI) {
    //         return "Your symptoms indicate a possible gastrointestinal issue. Stay hydrated and consider a bland diet.";
    //     } else if (symptoms.includes("headache") && symptoms.includes("fatigue")) {
    //         return "You might be experiencing stress, dehydration, or need more rest. Make sure you're getting enough sleep and water.";
    //     } else {
    //         return "Based on your symptoms, I recommend monitoring how you feel and consulting a healthcare provider if symptoms persist or worsen.";
    //     }
    // };

    const handleSubmitSymptoms = () => {
        if (selectedSymptoms.length === 0) {
            addBotMessage(
                "I notice you haven't selected any symptoms. That's okay! If you're feeling well or prefer not to share, you can still consult a healthcare provider anytime.",
                1000
            );
            return;
        }

        // Add user message showing selected symptoms
        const symptomNames = selectedSymptoms
            .map((id) => SYMPTOMS.find((s) => s.id === id)?.name)
            .filter(Boolean)
            .join(", ");

        const userMessage: Message = {
            id: Date.now().toString(),
            type: "user",
            content: `I'm experiencing: ${symptomNames}`,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setShowSymptoms(false);
        setIsConnecting(true);
        setConversationPhase("diagnosis");

        addBotMessage("Thank you for sharing your symptoms. Let me analyze this information for you...", 1000);

        // Try to connect to WebSocket
        setTimeout(() => {
            const socket = connectWebSocket();

            if (socket) {
                // Emit the "predict" event directly after connecting
                socket.emit("predict", {
                    symptoms: selectedSymptoms,
                });
            }

            // Fallback timeout
            setTimeout(() => {
                if (isConnecting && !diagnosis) {
                    handleConnectionError();
                }
            }, 5000);
        }, 2000);
    };

    const groupedSymptoms = SYMPTOMS.reduce((acc, symptom) => {
        if (!acc[symptom.category]) {
            acc[symptom.category] = [];
        }
        acc[symptom.category].push(symptom);
        return acc;
    }, {} as Record<string, Symptom[]>);

    return (
        <div className="min-h-screen bg-gradient-background">
            <div className="container mx-auto max-w-4xl p-4">
                {/* Header */}
                <div className="text-center py-6">
                    <div className="flex items-center justify-center gap-3 mb-2">
                        <div className="p-3 bg-gradient-primary rounded-full">
                            <Stethoscope className="h-8 w-8 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-primary">ClinIntel</h1>
                    </div>
                    <p className="text-muted-foreground">Your intelligent medical diagnostic companion</p>
                </div>

                {/* Chat Container */}
                <Card className="bg-chat-background border-0 shadow-xl">
                    <div ref={chatContainerRef} className="h-[600px] overflow-y-auto p-6 space-y-4">
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex items-start gap-3 animate-fade-in ${message.type === "user" ? "flex-row-reverse" : ""}`}
                            >
                                <div
                                    className={`p-2 rounded-full flex-shrink-0 ${
                                        message.type === "bot" ? "bg-gradient-secondary" : "bg-gradient-primary"
                                    }`}
                                >
                                    {message.type === "bot" ? (
                                        <Heart className="h-5 w-5 text-white" />
                                    ) : (
                                        <MessageCircle className="h-5 w-5 text-white" />
                                    )}
                                </div>

                                <div className={`max-w-[80%] ${message.type === "user" ? "text-right" : ""}`}>
                                    <div
                                        className={`p-4 rounded-2xl shadow-sm ${
                                            message.type === "bot"
                                                ? "bg-chat-bot text-chat-bot-foreground rounded-tl-sm"
                                                : "bg-chat-user text-chat-user-foreground rounded-tr-sm"
                                        }`}
                                    >
                                        <p className="text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: message.content }}></p>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {message.timestamp.toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}
                                    </p>
                                </div>
                            </div>
                        ))}

                        {/* Typing Indicator */}
                        {isTyping && (
                            <div className="flex items-start gap-3 animate-fade-in">
                                <div className="p-2 rounded-full flex-shrink-0 bg-gradient-secondary">
                                    <Heart className="h-5 w-5 text-white" />
                                </div>
                                <div className="bg-chat-bot p-4 rounded-2xl rounded-tl-sm shadow-sm">
                                    <div className="flex gap-1">
                                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-typing"></div>
                                        <div
                                            className="w-2 h-2 bg-muted-foreground rounded-full animate-typing"
                                            style={{ animationDelay: "0.2s" }}
                                        ></div>
                                        <div
                                            className="w-2 h-2 bg-muted-foreground rounded-full animate-typing"
                                            style={{ animationDelay: "0.4s" }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Symptoms Selection */}
                        {showSymptoms && (
                            <div className="animate-fade-in">
                                <Card className="p-6 bg-accent/50 border-accent">
                                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                        <Stethoscope className="h-5 w-5 text-primary" />
                                        Symptom Checklist
                                    </h3>

                                    {Object.entries(groupedSymptoms).map(([category, symptoms]) => (
                                        <div key={category} className="mb-6">
                                            <Badge variant="secondary" className="mb-3">
                                                {category}
                                            </Badge>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {symptoms.map((symptom) => (
                                                    <div key={symptom.id} className="flex items-center space-x-3">
                                                        <Checkbox
                                                            id={symptom.id}
                                                            checked={selectedSymptoms.includes(symptom.id)}
                                                            onCheckedChange={(checked) => handleSymptomChange(symptom.id, checked as boolean)}
                                                        />
                                                        <label
                                                            htmlFor={symptom.id}
                                                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                                                        >
                                                            {symptom.name}
                                                        </label>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}

                                    <div className="flex justify-center pt-4">
                                        <Button
                                            onClick={handleSubmitSymptoms}
                                            disabled={isConnecting}
                                            className="bg-gradient-primary hover:opacity-90 transition-opacity px-8"
                                        >
                                            {isConnecting ? (
                                                <>
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    Analyzing...
                                                </>
                                            ) : (
                                                <>
                                                    <Send className="mr-2 h-4 w-4" />
                                                    Get Assessment
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </Card>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Chat Input */}
                    {conversationPhase !== "greeting" && !showSymptoms && (
                        <div className="border-t bg-card p-4">
                            <form onSubmit={handleSendMessage} className="flex gap-3">
                                <Input
                                    ref={inputRef}
                                    value={inputMessage}
                                    onChange={(e) => setInputMessage(e.target.value)}
                                    placeholder={conversationPhase === "chatting" ? "Tell me how you're feeling..." : "Type your message..."}
                                    className="flex-1 bg-background border-muted"
                                    disabled={isTyping || isConnecting}
                                />
                                <Button
                                    type="submit"
                                    disabled={!inputMessage.trim() || isTyping || isConnecting}
                                    className="bg-gradient-primary hover:opacity-90 transition-opacity"
                                >
                                    <Send className="h-4 w-4" />
                                </Button>
                            </form>
                            <p className="text-xs text-muted-foreground mt-2 text-center">Share your symptoms and concerns - I'm here to help! 💙</p>
                        </div>
                    )}
                </Card>

                {/* Footer */}
                <div className="text-center py-6">
                    <p className="text-xs text-muted-foreground">
                        ⚠️ This tool is for informational purposes only and is not a substitute for professional medical advice. Always consult with a
                        qualified healthcare provider for proper diagnosis and treatment.
                    </p>
                </div>
            </div>
        </div>
    );
}
