import {Routes,Route} from 'react-router-dom'
import Login from '../Components/Login'
import Dashboard from '../Components/Dashboard'
import Register from '../Components/Register'
import ProtectedRoute from './protected'
import Profile from '../Components/Profile'
import Leaderboard from '../Components/Leaderboard'
import CompilerSpecificProblem from '../Components/CompilerSpecificProblem'

const Router=()=>{
    return(

        <Routes>
            <Route path="/auth/login" element={<Login />} />
            <Route path="/auth/register" element={<Register />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/profile/edit" element={<Profile />} />
            <Route path="/profile/submissions" element={<Profile />} />
            <Route path="/profile/coins" element={<Profile />} />
            <Route path="/problems/:id" element={<CompilerSpecificProblem />} />
            <Route path="/profile/logout" element={<Profile />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        </Routes>
    )
}
export default Router;