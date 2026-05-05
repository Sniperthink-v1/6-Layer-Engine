import { Workbook } from "@/components/Workbook";
import { useNavigate } from "react-router-dom";

const InputLayer = () => {
  const navigate = useNavigate();
  
  return <Workbook onBack={() => navigate("/")} />;
};

export default InputLayer;
