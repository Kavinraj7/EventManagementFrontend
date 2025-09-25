import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import "./Landingpage.css";
import { logout } from "../auth/auth";
const baseurl = "http://localhost:8080/staff";




export default function LandingpageStaff() {
    const { id } = useParams();
    const [Event, setEvent] = useState([]);
    const [Availability, setAvailability] = useState(true)
    const [Selectedevent, SetSelectedevent] = useState('');
    const [Message, setMessage] = useState('');
    const [ShowPopup, setShowPopup] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchallevent = async (e) => {
            try {
                const response = await axios.get(`${baseurl}/ShowAllEvent`, {
                    params: { id },
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
                });
                const data = response.data;
                console.log("Raw backend response:", data);
                if (response.status !== 200) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                };
                const fetchedevent = data.map(event => ({
                    id: event.eid,
                    name: event.etitle,
                    location: event.elocation,
                    date: event.edate,
                    budget: event.ebudget,
                    pid: event.pid,
                    estatus: event.estatus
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
    const availableevents = Event.filter(e => e.estatus === "Planner Accepted")
    console.log(Event)
    const myevents = Event.filter(e => e.estatus === "Staff Accepted")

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
                                    (<button onClick={() => { acceptevent(event.id, id) }}>Accept the event</button>) : (null)
                                }
                            </div>
                        </div>
                    ))
                    ) : (<div>No Events Found</div>)
                }
            </div>
        );
    }

    const acceptevent = async (eid, sid) => {
        try {
            const response = await axios.put(`${baseurl}/acceptevent`, null, {
                params: { eid, sid },
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });
            const data = response.data
            if (data === "Data Updated") {
                console.log("Accepted the event")
                setEvent(prevEvents =>
                    prevEvents.map(ev =>
                        ev.id === eid ? { ...ev, estatus: "Staff Accepted" } : ev
                    )
                );
            }
            else {
                console.log("Acceptance Failed");
            }
        } catch (Error) {
            console.log("Caught Error", Error)
        }
    }

    const handlelogout = () =>{
        logout();
        window.location.replace("/login");
    }

    return (
        <div className="event-page">
            <nav className="navbar">
                <div className="navbar-left">
                    <h2 className="site-title">Event Management System</h2>
                </div>
                <div className="navbar-right">
                    <button>Home</button>
                    <button>Staff Management</button>
                    <button>Contact</button>
                    <button onClick={handlelogout}>Logout</button>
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
            {ShowPopup && <Showalltask eventid={Selectedevent} onClose={() => setShowPopup(false)} Staffid={id} />};
        </div>
    );
}

function Showalltask({ eventid, onClose, Staffid }) {
    console.log(eventid)
    const [Task, setTask] = useState([]);
    const [Statusupdate, setStatusUpdate] = useState(false);
    const [Taskid, setTaskid] = useState('')
    const [NewStatus, setNewStatus] = useState('');
    const [Vendorname, setVendorname] = useState('');
    const [Vendorcontact, setVendorContact] = useState('');
    const token = localStorage.getItem("token");
    console.log("Token:", token);

    // Taking the task from DB
    useEffect(() => {
        const fetchtasks = async (eid, sid) => {
            try {
                const response = await axios.get(`${baseurl}/showtasks`, {
                    params: { eid, sid },
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
                });
                const data = response.data;
                const fetchedtask = data.map(task => ({
                    id: task.tid,
                    type: task.task_type,
                    details: task.description,
                    budget: task.ebudget,
                    status: task.status,
                    staff: task.assigned_staff,
                    vname: task.vendor_name,
                    contact: task.vendor_contact
                }));
                setTask(fetchedtask);
            } catch (Error) {
                console.log("Failed to fetch tasks", Error);
            }
        };
        fetchtasks(eventid, Staffid);
    }, [eventid])



    // Editing the Status
    const editable = (task) => {
        console.log("got id", task)
        return (
            <tr key={task.id}>
                <td>{task.id}</td>
                <td>{task.type}</td>
                <td>{task.details}</td>
                <td>{task.budget}</td>
                <td><select value={NewStatus} id="status" name="status" onChange={(e) => setNewStatus(e.target.value)}>
                    <option value="Staff Accepted">Staff Accepted</option>
                    <option value="Vendor Assigned">Vendor Assigned</option>
                </select></td>
                <td><input type="text" value={Vendorname} id="vendorname" name="vendorname" onChange={(e) => setVendorname(e.target.value)} /></td>
                <td><input type="tel" value={Vendorcontact} id="vendorcontact" name="vendorcontact" onChange={(e) => setVendorContact(e.target.value)} /></td>
                <td><button onClick={() => editstatus(task.id, NewStatus, Vendorname, Vendorcontact || task.status)}>Update</button></td>
            </tr>
        );
    }

    //Pushing the Status Changes to DB and updating frontend
    const editstatus = async (taskid, status, vname, vcontact) => {
        try {
            const response = await axios.put(`${baseurl}/TaskStatus`, null, {
                params: { status, taskid },
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });
            const response1 = await axios.put(`${baseurl}/updatevendors`, null, {
                params: { task_id: taskid, name: vname, contact: vcontact },
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });
            const statuses1 = response1.data;
            const statuses = response.data;
            console.log(statuses)
            console.log(statuses1)
            setStatusUpdate(false)
            setTask(prevtask => prevtask.map(task => task.id === taskid ? { ...task, status, vname: Vendorname, contact: Vendorcontact } : task));
            setVendorname('')
            setVendorContact('')
            setNewStatus('')
        } catch (Error) {
            console.log("Error Writing Status", Error)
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
                            <th>Vendor Name</th>
                            <th>Contact Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {Task.map(t => (Statusupdate && Taskid === t.id ?
                            (editable(t)) : (
                                <tr key={t.id}>
                                    <td>{t.id}</td>
                                    <td>{t.type}</td>
                                    <td>{t.details}</td>
                                    <td>{t.budget}</td>
                                    <td>{t.status}</td>
                                    <td>{t.vname}</td>
                                    <td>{t.contact}</td>
                                    {t.status === "Staff Accepted" ? (<td><button onClick={() => { setStatusUpdate(true); setTaskid(t.id); setNewStatus(t.status); setVendorname(''); setVendorContact(''); }}>Edit</button></td>) : (null)}
                                </tr>
                            )))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}


