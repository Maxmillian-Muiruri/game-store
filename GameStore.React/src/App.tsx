import { Outlet } from 'react-router-dom';
import NavMenu from './components/NavMenu';
import { ToastProvider } from './components/ToastContainer';

function App() {
    return (
        <ToastProvider>
            <NavMenu />
            <div className="container">
                <Outlet />
            </div>
        </ToastProvider>
    );
}

export default App;
