import os
from dataclasses import dataclass
from typing import List, Optional

from flask import Flask, jsonify, request, Response
from flask_cors import CORS
import psycopg2
import psycopg2.extras
from markupsafe import escape

app = Flask(__name__, static_folder=".", static_url_path="")
CORS(app)


def get_db_connection():
    return psycopg2.connect(
        host="192.168.56.30",
        port=5432,
        dbname="dashboard",
        user="webuser1",
        password="student",
    )


@dataclass
class FacultyMember:
    id: Optional[int]
    name: str = ""
    rank: str = ""
    email: str = ""
    phone: str = ""
    office: str = ""
    research_interests: str = ""
    remarks: str = ""

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "rank": self.rank,
            "email": self.email,
            "phone": self.phone,
            "office": self.office,
            "research_interests": self.research_interests,
            "remarks": self.remarks,
        }

    def to_html_row(self) -> str:
        return f"""
        <tr>
            <td>{escape(self.name)}</td>
            <td>{escape(self.rank)}</td>
            <td>{escape(self.email)}</td>
            <td>{escape(self.phone)}</td>
            <td>{escape(self.office)}</td>
            <td>{escape(self.research_interests)}</td>
            <td>{escape(self.remarks)}</td>
        </tr>
        """


class Faculty:
    SORTABLE_FIELDS = {
        "name",
        "rank",
        "email",
        "phone",
        "office",
        "research_interests",
        "remarks",
    }

    def __init__(self):
        self.members: List[FacultyMember] = []

    def fetch(self) -> List[FacultyMember]:
        conn = get_db_connection()
        try:
            with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
                cur.execute("""
                    SELECT
                        faculty_id AS id,
                        TRIM(
                            COALESCE(honorific, '') || ' ' ||
                            COALESCE(first, '') || ' ' ||
                            COALESCE(mi, '') || ' ' ||
                            COALESCE(last, '')
                        ) AS name,
                        rank,
                        email,
                        phone,
                        office,
                        research_interests,
                        remarks
                    FROM dept_faculty
                    ORDER BY last ASC, first ASC
                """)
                rows = cur.fetchall()

                self.members = [
                    FacultyMember(
                        id=row.get("id"),
                        name=row.get("name", "") or "",
                        rank=row.get("rank", "") or "",
                        email=row.get("email", "") or "",
                        phone=row.get("phone", "") or "",
                        office=row.get("office", "") or "",
                        research_interests=row.get("research_interests", "") or "",
                        remarks=row.get("remarks", "") or "",
                    )
                    for row in rows
                ]
        finally:
            conn.close()

        return self.members

    def search(self, query: str, fields: List[str] = None) -> List[FacultyMember]:
        if not query:
            return self.members

        if fields is None:
            fields = list(self.SORTABLE_FIELDS)

        valid_fields = [field for field in fields if field in self.SORTABLE_FIELDS]
        query_lower = query.lower()

        results = []
        for member in self.members:
            for field in valid_fields:
                value = getattr(member, field, "")
                if query_lower in str(value).lower():
                    results.append(member)
                    break

        return results

    def sort(self, faculty_list: List[FacultyMember], field: str, ascending: bool = True) -> List[FacultyMember]:
        if field not in self.SORTABLE_FIELDS:
            raise ValueError(
                f"Cannot sort by '{field}'. Allowed fields: {sorted(self.SORTABLE_FIELDS)}"
            )

        return sorted(
            faculty_list,
            key=lambda member: str(getattr(member, field, "") or "").lower(),
            reverse=not ascending,
        )

    def render_html(self, faculty_list: List[FacultyMember]) -> str:
        if not faculty_list:
            return '<tr><td colspan="7" style="text-align:center">No results found.</td></tr>'
        return "".join(member.to_html_row() for member in faculty_list)

    def to_dict_list(self, faculty_list: List[FacultyMember]) -> List[dict]:
        return [member.to_dict() for member in faculty_list]


@dataclass
class Course:
    id: Optional[int]
    number: str = ""
    title: str = ""
    gu: str = ""
    ch: str = ""
    frequency: str = ""
    active: str = ""
    description: str = ""

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "number": self.number,
            "title": self.title,
            "gu": self.gu,
            "ch": self.ch,
            "frequency": self.frequency,
            "active": self.active,
            "description": self.description,
        }

    def to_html_row(self) -> str:
        active_text = self.active
        if isinstance(active_text, bool):
            active_text = "Yes" if active_text else "No"

        return f"""
        <tr>
            <td>{escape(self.number)}</td>
            <td>{escape(self.title)}</td>
            <td>{escape(self.gu)}</td>
            <td>{escape(self.ch)}</td>
            <td>{escape(self.frequency)}</td>
            <td>{escape(str(active_text))}</td>
            <td>{escape(self.description)}</td>
        </tr>
        """


class CourseCatalog:
    SORTABLE_FIELDS = {
        "number",
        "title",
        "gu",
        "ch",
        "frequency",
        "active",
        "description",
    }

    def __init__(self):
        self.courses: List[Course] = []

    def fetch(self) -> List[Course]:
        conn = get_db_connection()
        try:
            with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
                cur.execute("""
                    SELECT
                        course_id AS id,
                        prefix || ' ' || number AS number,
                        title,
                        gu,
                        ch,
                        frequency,
                        active,
                        description
                    FROM dept_courses
                    ORDER BY prefix ASC, number ASC
                """)
                rows = cur.fetchall()

                self.courses = [
                    Course(
                        id=row.get("id"),
                        number=str(row.get("number", "") or ""),
                        title=row.get("title", "") or "",
                        gu=str(row.get("gu", "") or ""),
                        ch=str(row.get("ch", "") or ""),
                        frequency=row.get("frequency", "") or "",
                        active=row.get("active", "") if row.get("active", "") is not None else "",
                        description=row.get("description", "") or "",
                    )
                    for row in rows
                ]
        finally:
            conn.close()

        return self.courses

    def search(self, query: str) -> List[Course]:
        if not query:
            return self.courses

        q = query.lower()
        return [
            course for course in self.courses
            if any(q in str(value).lower() for value in course.to_dict().values())
        ]

    def sort(self, course_list: List[Course], field: str, ascending: bool = True) -> List[Course]:
        if field not in self.SORTABLE_FIELDS:
            raise ValueError(
                f"Cannot sort by '{field}'. Allowed fields: {sorted(self.SORTABLE_FIELDS)}"
            )

        return sorted(
            course_list,
            key=lambda course: str(getattr(course, field, "") or "").lower(),
            reverse=not ascending,
        )

    def render_html(self, course_list: List[Course]) -> str:
        if not course_list:
            return '<tr><td colspan="7" style="text-align:center">No results found.</td></tr>'
        return "".join(course.to_html_row() for course in course_list)

    def to_dict_list(self, course_list: List[Course]) -> List[dict]:
        return [course.to_dict() for course in course_list]


@app.route("/")
@app.route("/index.html")
def faculty_page():
    return app.send_static_file("index.html")


@app.route("/courses.html")
def courses_page():
    return app.send_static_file("courses.html")


@app.route("/api/faculty", methods=["GET"])
def get_faculty():
    faculty = Faculty()
    faculty.fetch()

    search_query = request.args.get("search", "").strip()
    raw_fields = request.args.get("field", "").strip()
    sort_field = request.args.get("sort", "").strip().lower()
    order = request.args.get("order", "asc").strip().lower()

    fields = [f.strip() for f in raw_fields.split(",") if f.strip()] if raw_fields else None
    results = faculty.search(search_query, fields)

    if sort_field:
        try:
            results = faculty.sort(results, sort_field, ascending=(order != "desc"))
        except ValueError as e:
            return jsonify({"error": str(e)}), 400

    return jsonify({
        "faculty": faculty.to_dict_list(results),
        "total": len(results)
    })


@app.route("/api/faculty/html", methods=["GET"])
def get_faculty_html():
    faculty = Faculty()
    faculty.fetch()

    search_query = request.args.get("search", "").strip()
    raw_fields = request.args.get("field", "").strip()
    sort_field = request.args.get("sort", "").strip().lower()
    order = request.args.get("order", "asc").strip().lower()

    fields = [f.strip() for f in raw_fields.split(",") if f.strip()] if raw_fields else None
    results = faculty.search(search_query, fields)

    if sort_field:
        try:
            results = faculty.sort(results, sort_field, ascending=(order != "desc"))
        except ValueError as e:
            return Response(str(e), status=400, mimetype="text/plain")

    return Response(faculty.render_html(results), mimetype="text/html")


@app.route("/api/faculty/<int:faculty_id>", methods=["GET"])
def get_faculty_member(faculty_id):
    conn = get_db_connection()
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
            cur.execute("""
                SELECT
                    faculty_id AS id,
                    TRIM(
                        COALESCE(honorific, '') || ' ' ||
                        COALESCE(first, '') || ' ' ||
                        COALESCE(mi, '') || ' ' ||
                        COALESCE(last, '')
                    ) AS name,
                    rank,
                    email,
                    phone,
                    office,
                    research_interests,
                    remarks
                FROM dept_faculty
                WHERE faculty_id = %s
            """, (faculty_id,))
            row = cur.fetchone()

            if row is None:
                return jsonify({"error": "Faculty member not found"}), 404

            member = FacultyMember(
                id=row.get("id"),
                name=row.get("name", "") or "",
                rank=row.get("rank", "") or "",
                email=row.get("email", "") or "",
                phone=row.get("phone", "") or "",
                office=row.get("office", "") or "",
                research_interests=row.get("research_interests", "") or "",
                remarks=row.get("remarks", "") or "",
            )
            return jsonify(member.to_dict())
    finally:
        conn.close()


@app.route("/api/courses", methods=["GET"])
def get_courses():
    catalog = CourseCatalog()
    catalog.fetch()

    search_query = request.args.get("search", "").strip()
    sort_field = request.args.get("sort", "").strip().lower()
    order = request.args.get("order", "asc").strip().lower()

    results = catalog.search(search_query)

    if sort_field:
        try:
            results = catalog.sort(results, sort_field, ascending=(order != "desc"))
        except ValueError as e:
            return jsonify({"error": str(e)}), 400

    return jsonify({
        "courses": catalog.to_dict_list(results),
        "total": len(results)
    })


@app.route("/api/courses/html", methods=["GET"])
def get_courses_html():
    catalog = CourseCatalog()
    catalog.fetch()

    search_query = request.args.get("search", "").strip()
    sort_field = request.args.get("sort", "").strip().lower()
    order = request.args.get("order", "asc").strip().lower()

    results = catalog.search(search_query)

    if sort_field:
        try:
            results = catalog.sort(results, sort_field, ascending=(order != "desc"))
        except ValueError as e:
            return Response(str(e), status=400, mimetype="text/plain")

    return Response(catalog.render_html(results), mimetype="text/html")


if __name__ == "__main__":
    app.run(debug=True, port=5000)