import Providers from "./provider";
import AppRouter from "./routes/app.routes";

function App() {
  return (
    <Providers>
      <AppRouter />
    </Providers>
  );
}

export default App;
