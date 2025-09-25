import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import "./Landingpage.css";
import axios from 'axios';
import { logout } from "../auth/auth";

const baseurl = "http://localhost:8080/planner";




export default function Landingpage() {
    const { id } = useParams();
    console.log(id)
    const [Event, setEvent] = useState([]);
    const [Availability, setAvailability] = useState(true)
    const [Selectedevent, SetSelectedevent] = useState('');
    const [Message, setMessage] = useState('');
    const [ShowPopup, setShowPopup] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchallevent = async (e) => {
            try {
                const response = await axios.get(`${baseurl}/showallevent`,{
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}`}
                });
                const data = response.data;
                if (response.status !== 200) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                };
                const fetchedevent = data.map(event => ({
                    id: event.eid,
                    name: event.etitle,
                    location: event.elocation,
                    date: event.edate,
                    budget: event.ebudget,
                    pid: event.pid
                }));
                setMessage("Events Fetched Successfully")
                setEvent(fetchedevent);
            } catch (e) {
                console.log("Error Fetching Event");
                setMessage("Events Fetching Failed")
            }
        };
        fetchallevent();
    }, []);

    // Filtering events based on tabs
    const availableevents = Event.filter(event => event.pid === 0)
    const myevents = Event.filter(event => event.pid === parseInt(id))
    console.log(myevents)

    // displaying events based on filter
    const renderevents = (filteredevents, availability) => {
        return (
            <div className="Cardcontainers">
                {filteredevents.length > 0 ?
                    (filteredevents.map(event =>
                    (
                        <div className="card" key={event.id}>
                            <h1>{event.name}</h1>
                            <div className="details">
                                <h3>{event.location}</h3>
                                <h3>{event.date}</h3>
                                <h2>{event.budget}</h2>
                            </div>
                            <div className="cardbuttons">
                                <button onClick={() => { SetSelectedevent(event.id); setShowPopup(true); }}>View Details</button>
                                {availability ?
                                    (<button onClick={()=>{acceptevent(event.id,id)}}>Accept the event</button>) : (null)
                                }
                            </div>
                        </div>
                    ))
                    ) : (<div>No Events Found</div>)
                }
            </div>
        );
    }
    // To Accept the event
    const acceptevent = async(eid,id)=>{
        try{
            const response = await axios.put(`${baseurl}/acceptevent`,null,{params:{ eid,id},
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}`}
                });
            const data = response.data
            if(data==="Data Updated"){
                console.log("Accepted the event")
                setEvent(prevevent=>prevevent.map(ev=>ev.id===eid?({...ev,pid:parseInt(id)}):ev));
            }
            else{
                console.log("Acceptance Failed");
            }
        }catch(Error){
            console.log("Caught Error")
        }
    }

     const handleLogout = () => {
        logout(); 
        window.location.replace("/login");
    };

    // HTML to display events and landing page
    return (
        <div className="event-page">
            <nav className="navbar">
                <div className="navbar-left">
                    <h2 className="site-title">Event Management System</h2>
                </div>
                <div className="navbar-right">
                    <button>Home</button>
                    <button>Staff Management</button> 
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </nav>
            <header className="page-header">
                <h1>My Event Dashboard</h1>
                <p>Manage your events and explore what's available</p>
            </header>
            <div className="Navopt">
                <button onClick={() => setAvailability(false)}>My Events</button>
                <button onClick={() => setAvailability(true)}>Available Events</button>
            </div>
            {Availability ? (renderevents(availableevents, Availability)) : (renderevents(myevents, Availability))}
            {ShowPopup && <Showalltask eventid={Selectedevent} onClose={() => setShowPopup(false)} />};
        </div>
    );
}

// Component to apply on task pop up
function Showalltask({ eventid, onClose }) {
    console.log(eventid)
    const [Task, setTask] = useState([]);
    const [Statusupdate,setStatusUpdate] = useState(false);
    const [Taskid,setTaskid] = useState('')
    const [NewStatus,setNewStatus] = useState('');
    const [Staffname,setStaffname] = useState([]);
    const [Staffvalue, setStaffvalue] = useState('');
    const [Staffid,setStaffid] = useState('');

    // Taking the task from DB
    useEffect(() => {
        const fetchtasks = async (eid) => {
            try {
                const response = await axios.get(`${baseurl}/showtasks`, { params: { eid },
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}`}
                 });
                const response1 = await axios.get(`${baseurl}/showallplanners`,{
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}`}
                });
                const data = response.data;
                const data1 = response1.data;
                console.log("Raw tasks from backend:", data);
                const sname = data1.map(staff=>({
                    id: staff.uid,
                    name: staff.username
                }));
                console.log("Staff list:", sname);
                setStaffname(sname);
                const fetchedtask = data.map(task => {
                    console.log("Task assigned_staff:", task.assigned_staff);
                    return{
                        id: task.tid,
                        type: task.task_type,
                        details: task.description,
                        budget: task.ebudget,
                        status: task.status,
                        staff: task.usermodel ? task.usermodel.username : "Not Assigned",
                        vname: task.vendor_name,
                        contact: task.vendor_contact,
                    };
                });
                setTask(fetchedtask)
            } catch (Error) {
                console.log("Failed to fetch tasks");
            }
        };
        fetchtasks(eventid);
    }, [eventid])



    // Editing the Status and Staff Name
    const editable = (task) => {
        console.log("got id",task)
        return (
            <tr key={task.id}>
                <td>{task.id}</td>
                <td>{task.type}</td>
                <td>{task.details}</td>
                <td>{task.budget}</td>
                <td><select value={NewStatus} id="status" name="status" onChange={(e) => setNewStatus(e.target.value)}>
                    <option value="Planner Accepted">Planner Accepted</option>
                    <option value="Staff Assigned">Staff Assigned</option> 
                    <option value="Completed">Completed</option>
                </select></td> 
                <td><select value={Staffid ? `${Staffid}|${Staffvalue}` : ""} id="staff" name="staff" onChange={(e) => {
                    const [id, name] = e.target.value.split("|");
                    setStaffid(id);
                    setStaffvalue(name);
                }}>
                    <option value="">-- Select Staff --</option> 
                    {Staffname.map(sn=>
                        <option key={sn.id} value={`${sn.id}|${sn.name}`}>{sn.name}</option>)}
                </select></td>
                <td>{task.vname}</td>
                <td>{task.contact}</td>
                <td><button onClick={()=>{editstatus(task.id,NewStatus||task.status);
                    if(Staffid)
                    assignstaff(task.id,Staffid,Staffvalue);}}>Update</button></td>
            </tr>
        );
    }

    //Pushing the Status Changes to DB and updating frontend
    const editstatus= async(taskid,status)=>{
        try{
            const response = await axios.put(`${baseurl}/TaskStatus`,null, {params:{status,taskid},
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}`}
                });
            const statuses = response.data;
            console.log(statuses)
            setStatusUpdate(false)
            setTask(prevtask=>prevtask.map(task=>task.id===taskid?{...task,status}:task));
        }catch(Error){
            console.log("Error Writing Status",Error)
        }
    }

    //Pushing the Staff changes to DB and updating Frontend
    const assignstaff = async(tid,sid,Sname)=>{
        try{
            const response = await axios.post(`${baseurl}/assigntasks`,{taskId: String(tid), staffId: parseInt(sid, 10)},{ 
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}`}
                });
            console.log(response.data);
            setTask(prevtask=>prevtask.map(task=>task.id===tid?{...task,staff:Sname}:task));
        }catch(Error){
            console.log(Error);
        }
    }

    //HTML to dsiplay Tasks
    return (
        <div className="popup-overlay">
            <div className="popup-content">
                <button className="close-btn" onClick={onClose}>✖</button>
                <h2>Task Details</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Task id</th>
                            <th>Task Type</th>
                            <th>Task Details</th>
                            <th>Task Budget</th>
                            <th>Task Status</th>
                            <th>Allocated Staff Name</th>
                            <th>Vendor Name</th>
                            <th>Contact Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {Task.map(t => (Statusupdate && Taskid===t.id?
                        (editable(t)):(
                            <tr key={t.id}>
                                <td>{t.id}</td>
                                <td>{t.type}</td>
                                <td>{t.details}</td>
                                <td>{t.budget}</td>
                                <td>{t.status}</td>
                                <td>{t.staff}</td>
                                <td>{t.vname}</td>
                                <td>{t.contact}</td>
                                {t.status==="Posted"?(null):(<td><button onClick={()=>{setStatusUpdate(true);setTaskid(t.id);setNewStatus(t.status)}}>Edit</button></td>)}
                            </tr>
                        )))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

