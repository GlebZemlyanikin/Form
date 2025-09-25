import ApplicationForm from '../components/ApplicationForm';
import { Link } from 'react-router-dom';

export default function Home() {
    return (
        <>
            <div className="top-bar">
                <Link to="/login">
                    <button>Войти</button>
                </Link>
            </div>
            <div className="container" style={{ paddingTop: 72 }}>
                <h1>Оставьте заявку</h1>
                <ApplicationForm />
            </div>
        </>
    );
}
