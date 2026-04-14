import { useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { toast } from "sonner";
import { useData } from "../lib/dataContext";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Search, Plus, CheckCircle, XCircle, Clock, ArrowRight } from "lucide-react";
import { mockReorderRequests } from "../lib/mockData";

interface ReorderRequestsModuleProps {
  onCreateRequest?: () => void;
}

export function ReorderRequestsModule({ onCreateRequest }: ReorderRequestsModuleProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { updateReorderRequest } = useData();

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'approved': return 'default';
      case 'pending': return 'secondary';
      case 'converted': return 'outline';
      case 'rejected': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'converted':
        return <ArrowRight className="h-4 w-4 text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-amber-500" />;
    }
  };

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'secondary';
    }
  };

  const filteredRequests = mockReorderRequests.filter((request) => {
    const matchesSearch = 
      request.productName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.requestedBy.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || request.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingCount = mockReorderRequests.filter(r => r.status === 'pending').length;
  const approvedCount = mockReorderRequests.filter(r => r.status === 'approved').length;
  const convertedCount = mockReorderRequests.filter(r => r.status === 'converted').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2>Reorder Requests</h2>
          <p className="text-muted-foreground">Manage inventory reorder requests and conversions</p>
        </div>
        <Button onClick={onCreateRequest}>
          <Plus className="mr-2 h-4 w-4" />
          Create Request
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Total Requests</p>
              <div className="text-2xl">{mockReorderRequests.length}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Pending</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl">{pendingCount}</div>
                <Clock className="h-5 w-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Approved</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl">{approvedCount}</div>
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Converted to PO</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl">{convertedCount}</div>
                <ArrowRight className="h-5 w-5 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search requests..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="converted">Converted</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Requested By</TableHead>
                <TableHead>Quantity Needed</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Requested On</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequests.map((request) => (
                <TableRow key={request.requestId}>
                  <TableCell>REQ-{request.requestId}</TableCell>
                  <TableCell>
                    <div>
                      <div>{request.productName}</div>
                      <div className="text-muted-foreground">ID: {request.productId}</div>
                    </div>
                  </TableCell>
                  <TableCell>{request.requestedBy}</TableCell>
                  <TableCell>{request.quantityNeeded} units</TableCell>
                  <TableCell>
                    <Badge variant={getPriorityBadgeVariant(request.priority)}>
                      {request.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(request.status)}
                      <Badge variant={getStatusBadgeVariant(request.status)}>
                        {request.status}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    {new Date(request.requestedOn).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {request.status === 'pending' && (
                        <>
                          <Button variant="ghost" size="sm" onClick={() => {
                            updateReorderRequest(request.requestId, {
                              ...request,
                              status: 'approved',
                            });
                            toast.success(`Request REQ-${request.requestId} approved`);
                          }}>
                            Approve
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => {
                            updateReorderRequest(request.requestId, {
                              ...request,
                              status: 'rejected',
                            });
                            toast.success(`Request REQ-${request.requestId} rejected`);
                          }}>
                            Reject
                          </Button>
                        </>
                      )}
                      {request.status === 'approved' && (
                        <Button variant="ghost" size="sm" onClick={() => {
                          updateReorderRequest(request.requestId, {
                            ...request,
                            status: 'converted',
                          });
                          toast.success(`Request converted to Purchase Order`);
                        }}>
                          Convert to PO
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="text-muted-foreground">
        Showing {filteredRequests.length} of {mockReorderRequests.length} requests
      </div>
    </div>
  );
}
