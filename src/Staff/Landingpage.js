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
    const [PendingMap, setPendingMap] = useState({}); // eid -> pending count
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

                // Build pending map: count tasks needing staff acceptance per event
                try {
                    const pending = {};
                    await Promise.all(fetchedevent.map(async (ev) => {
                        try {
                            const r = await axios.get(`${baseurl}/showtasks`, {
                                params: { eid: ev.id, sid: id },
                                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
                            });
                            const tasks = r.data || [];
                            // Pending if status is 'Planner Accepted' or 'Staff Assigned'
                            pending[ev.id] = tasks.filter(t => (t.status === 'Planner Accepted' || t.status === 'Staff Assigned')).length;
                        } catch (er) {
                            pending[ev.id] = 0;
                        }
                    }));
                    setPendingMap(pending);
                } catch (er) {
                    console.log('Failed to compute pending tasks map', er);
                }
            } catch (e) {
                console.log("Error Fetching Event");
                setMessage("Events Fetching Failed")
            }
        };
        fetchallevent();
    }, []);
    const availableevents = Event.filter(e => (PendingMap[e.id] || 0) > 0);
    console.log(Event)
    // My Events: show all accepted events, even if there are pending tasks (so event appears in both tabs)
    const myevents = Event.filter(e => e.estatus === "Staff Accepted");

    const fmt = (v) => `₹${Number(v || 0).toLocaleString()}`;

    const renderevents = (filteredevents, availability) => {
        return (
            <div className="Cardcontainers">
                {filteredevents.length > 0 ?
                    (filteredevents.map(event =>
                    (
                        <div className={event.estatus === "Staff Accepted" ? "acceptedcard" : "card"} key={event.id}>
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
                                {availability ?
                                    (<button onClick={() => { acceptevent(event.id, id) }}>Accept the event</button>) : (null)
                                }
                            </div>
                        </div>
                    ))
                    ) : (<div className="empty-state">No Events Found</div>)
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
                // Decrement pending count for this event (there might be multiple pending tasks over time)
                setPendingMap(prev => ({ ...prev, [eid]: Math.max(0, (prev[eid] || 0) - 1) }));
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

    const totalEvents = Event.length;
    const totalBudget = Event.reduce((sum, e) => sum + (Number(e.budget) || 0), 0);
    const acceptedEvents = Event.filter(e => e.estatus === "Staff Accepted").length;
    const clientName = (typeof localStorage !== 'undefined' && (localStorage.getItem('username') || localStorage.getItem('name'))) || 'there';

    return (
        <div className="event-page">
            <nav className="navbar">
                <div className="navbar-left">
                    <h2 className="site-title">Event Management System</h2>
                </div>
                <div className="navbar-right">
                    <button>Home</button>
                    <button onClick={handlelogout}>Logout</button>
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
            {ShowPopup && <Showalltask eventid={Selectedevent} onClose={() => setShowPopup(false)} Staffid={id} mode={Availability ? 'available' : 'all'} />}
        </div>
    );
}

function Showalltask({ eventid, onClose, Staffid, mode = 'all' }) {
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
                // If opened from Available tab, show only pending tasks needing acceptance
                const pendingStatuses = ['Planner Accepted', 'Staff Assigned'];
                setTask(mode === 'available' ? fetchedtask.filter(t => pendingStatuses.includes(t.status)) : fetchedtask);
            } catch (Error) {
                console.log("Failed to fetch tasks", Error);
            }
        };
        fetchtasks(eventid, Staffid);
    }, [eventid, mode])



    // Editing the Status
    const editable = (task, idx) => {
        console.log("got id", task)
        return (
            <tr key={task.id}>
                <td>{idx + 1}</td>
                <td>{task.type}</td>
                <td>{task.details}</td>
                <td>{task.budget}</td>
                <td>
                    <div className="table-select">
                        <select value={NewStatus} id="status" name="status" onChange={(e) => setNewStatus(e.target.value)}>
                            <option value="Staff Accepted">Staff Accepted</option>
                            <option value="Vendor Assigned">Vendor Assigned</option>
                        </select>
                    </div>
                </td>
                <td><input className="table-input" type="text" value={Vendorname} id="vendorname" name="vendorname" placeholder="Vendor name" onChange={(e) => setVendorname(e.target.value)} /></td>
                <td><input className="table-input" type="tel" value={Vendorcontact} id="vendorcontact" name="vendorcontact" placeholder="Contact number" pattern="[0-9]{10}" maxLength={10} onChange={(e) => setVendorContact(e.target.value)} /></td>
                <td><button className="submit-btn" onClick={() => editstatus(task.id, NewStatus, Vendorname, Vendorcontact)}>Update</button></td>
            </tr>
        );
    }

    //Pushing the Status Changes to DB and updating frontend
    const editstatus = async (taskid, status, vname, vcontact) => {
        try {
            // Validate contact if provided: must be 10 digits
            if (vcontact && !/^\d{10}$/.test(String(vcontact))) {
                alert('Please enter a valid 10-digit contact number.');
                return;
            }
            // Guard: can't set Vendor Assigned without vendor details
            if (status === 'Vendor Assigned' && (!vname || !vcontact)) {
                alert('Please provide vendor name and contact to mark as Vendor Assigned.');
                return;
            }

            // If vendor details provided, auto-mark as Vendor Assigned
            const computedStatus = (vname && vcontact) ? 'Vendor Assigned' : status;

            const response = await axios.put(`${baseurl}/TaskStatus`, null, {
                params: { status: computedStatus, taskid },
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });

            // Update vendor details only if provided
            if (vname || vcontact) {
                await axios.put(`${baseurl}/updatevendors`, null, {
                    params: { task_id: taskid, name: vname, contact: vcontact },
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
                });
            }

            console.log(response.data);
            setStatusUpdate(false)
            setTask(prevtask => prevtask.map(task => task.id === taskid ? { ...task, status: computedStatus, vname: vname || task.vname, contact: vcontact || task.contact } : task));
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
                            <th>Vendor Name</th>
                            <th>Contact Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {Task.map((t, idx) => (Statusupdate && Taskid === t.id ?
                            (editable(t, idx)) : (
                                <tr key={t.id}>
                                    <td>{idx + 1}</td>
                                    <td>{t.type}</td>
                                    <td>{t.details}</td>
                                    <td>{t.budget}</td>
                                    <td><div className="status-select"><select value={t.status} disabled><option>{t.status}</option></select></div></td>
                                    <td>{t.vname}</td>
                                    <td>{t.contact}</td>
                                    {mode !== 'available' ? (
                                        <td><button className="submit-btn" onClick={() => { setStatusUpdate(true); setTaskid(t.id); setNewStatus(t.status); setVendorname(t.vname || ''); setVendorContact(t.contact || ''); }}>Edit</button></td>
                                    ) : null}
                                </tr>
                            )))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}


