import { EnhancedQuizComponent } from "./EnhancedQuizComponent";

export default function EnhancedQuizPage() {
  return (
    <EnhancedQuizComponent 
      showChat={true} 
      totalQuestions={10} 
    />
  );
}