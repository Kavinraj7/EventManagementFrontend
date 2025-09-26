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

    // Currency formatter
    const fmt = (v) => `₹${Number(v || 0).toLocaleString()}`;

    // displaying events based on filter
    const renderevents = (filteredevents, availability) => {
        return (
            <div className="Cardcontainers">
                {filteredevents.length > 0 ?
                    (filteredevents.map(event =>
                    (
                        <div className={event.pid && event.pid !== 0 ? "acceptedcard" : "card"} key={event.id}>
                            <h1>{event.name}</h1>
                            <div className="details">
                                <div className="meta-col">
                                    <div className="meta"><strong>Date:</strong> {event.date || '—'}</div>
                                    <div className="meta"><strong>Location:</strong> {event.location || '—'}</div>
                                </div>
                                <h2>{fmt(event.budget)}</h2>
                            </div>
                            <div className="cardbuttons">
                                <button onClick={() => { SetSelectedevent(event.id); setShowPopup(true); }}>View Details</button>
                                {availability ? (
                                    <button onClick={() => { acceptevent(event.id, id) }}>Accept the event</button>
                                ) : null}
                            </div>
                        </div>
                    ))
                    ) : (<div className="empty-state">No Events Found</div>)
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

    // Derived stats and greeting
    const totalEvents = Event.length;
    const totalBudget = Event.reduce((sum, e) => sum + (Number(e.budget) || 0), 0);
    const acceptedEvents = Event.filter(e => e.pid && e.pid !== 0).length;
    const clientName = (typeof localStorage !== 'undefined' && (localStorage.getItem('username') || localStorage.getItem('name'))) || 'there';

    // HTML to display events and landing page
    return (
        <div className="event-page">
            <nav className="navbar">
                <div className="navbar-left">
                    <h2 className="site-title">Event Management System</h2>
                </div>
                <div className="navbar-right">
                    <button>Home</button>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </nav>
            <header className="page-header">
                <div className="hero">
                    <h1>Hey! {clientName}, Start Managing your events</h1>
                    <p>Plan, budget and track everything in one beautiful dashboard</p>
                </div>
                <div className="stats-grid">
                    <div className="stat-card">
                        <span className="stat-label">Total Events</span>
                        <span className="stat-value">{totalEvents}</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-label">Total Budget</span>
                        <span className="stat-value">{fmt(totalBudget)}</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-label">Accepted</span>
                        <span className="stat-value">{acceptedEvents}</span>
                    </div>
                </div>
            </header>
            <div className="Navopt">
                <button onClick={() => setAvailability(false)}>My Events</button>
                <button onClick={() => setAvailability(true)}>Available Events</button>
            </div>
            {Availability ? (renderevents(availableevents, Availability)) : (renderevents(myevents, Availability))}
            {ShowPopup && <Showalltask eventid={Selectedevent} canEdit={!Availability} onClose={() => setShowPopup(false)} />}
        </div>
    );
}

// Component to apply on task pop up
function Showalltask({ eventid, onClose, canEdit = false }) {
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
    const editable = (task, idx) => {
        console.log("got id",task)
        return (
            <tr key={task.id}>
                <td>{idx + 1}</td>
                <td>{task.type}</td>
                <td>{task.details}</td>
                <td>{task.budget}</td>
                <td>
                    <div className="table-select">
                        <select value={NewStatus} id="status" name="status" onChange={(e) => setNewStatus(e.target.value)}>
                            <option value="Planner Accepted">Planner Accepted</option>
                            <option value="Staff Assigned">Staff Assigned</option>
                            <option value="Completed" disabled={!task.vname || !task.contact}>
                                Completed {(!task.vname || !task.contact) ? '(requires vendor details)' : ''}
                            </option>
                        </select>
                    </div>
                </td> 
                <td>
                    <div className="table-select">
                        <select value={Staffid ? `${Staffid}|${Staffvalue}` : ""} id="staff" name="staff" onChange={(e) => {
                    const [id, name] = e.target.value.split("|");
                    setStaffid(id);
                    setStaffvalue(name);
                }}>
                            <option value="">-- Select Staff --</option> 
                            {Staffname.map(sn=>
                                <option key={sn.id} value={`${sn.id}|${sn.name}`}>{sn.name}</option>)}
                        </select>
                    </div>
                </td>
                <td>{task.vname}</td>
                <td>{task.contact}</td>
                <td><button className="submit-btn" onClick={()=>{editstatus(task.id,NewStatus||task.status);
                    if(Staffid)
                    assignstaff(task.id,Staffid,Staffvalue);}}>Update</button></td>
            </tr>
        );
    }

    //Pushing the Status Changes to DB and updating frontend
    const editstatus= async(taskid,status)=>{
        try{
            const t = Task.find(x=>x.id===taskid);
            if(status==="Completed" && (!t || !t.vname || !t.contact)){
                alert("Please fill vendor name and contact before marking as Completed.");
                return;
            }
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
            // Auto-set status to 'Staff Assigned' after assigning
            try {
                await axios.put(`${baseurl}/TaskStatus`, null, {
                    params: { status: 'Staff Assigned', taskid: tid },
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
                });
            } catch (e) {
                console.log('Failed to auto-update status to Staff Assigned', e);
            }
            setTask(prevtask=>prevtask.map(task=>task.id===tid?{...task,staff:Sname,status:'Staff Assigned'}:task));
        }catch(Error){
            console.log(Error);
        }
    }

    //HTML to dsiplay Tasks
    return (
        <div className="popup-overlay">
            <div className="popup-content">
                <div className="popup-header">
                    <h2>Task Details</h2>
                    <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">✖</button>
                </div>
                <table className="pretty-table">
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
                        {Task.map((t, idx) => (Statusupdate && Taskid===t.id?
                        (editable(t, idx)):(
                            <tr key={t.id}>
                                <td>{idx + 1}</td>
                                <td>{t.type}</td>
                                <td>{t.details}</td>
                                <td>{t.budget}</td>
                                <td>
                                    <div className="status-select"><select value={t.status} disabled><option>{t.status}</option></select></div>
                                </td>
                                <td>{t.staff}</td>
                                <td>{t.vname}</td>
                                <td>{t.contact}</td>
                                {canEdit && t.status!=="Posted" ? (
                                    <td><button className="submit-btn" onClick={()=>{setStatusUpdate(true);setTaskid(t.id);setNewStatus(t.status)}}>Edit</button></td>
                                ) : null}
                            </tr>
                        ))) }
                    </tbody>
                </table>
            </div>
        </div>
    );
}

