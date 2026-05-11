import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import { CustomCursor } from "../components/common/CustomCursor";

const App = (): JSX.Element => (
  <>
    <RouterProvider router={router} />
    <CustomCursor />
  </>
);

export default App;
